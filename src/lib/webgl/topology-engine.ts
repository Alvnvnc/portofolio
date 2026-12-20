/**
 * Mesin topologi 3D tanpa dependensi (WebGL2 murni).
 *
 * Pipeline per frame:
 *   1. scene  : geometri prosedural -> FBO RGBA8
 *               R = luminansi, G = garis tepi, B = kedalaman, A = cakupan
 *   2. trail  : jejak kursor ping-pong 128x128
 *   3. screen : ordered Bayer 8x8 halftone (ink -> navy -> paper) + garis tepi 1 px
 *
 * Warna dikirim sebagai nilai sRGB apa adanya; tidak ada konversi ruang warna.
 */

export type TopologyMode = 'arch' | 'telemetry' | 'k8s' | 'spine';

export interface TopologyEngineOptions {
	canvas: HTMLCanvasElement;
	container: HTMLElement;
	mode: TopologyMode;
	/**
	 * Kotak (koordinat CSS viewport) tempat bentuk harus berada. Kanvas
	 * membentang seluruh viewport, jadi tanpa ini bentuk digambar di tengah
	 * layar — padahal jendela 3D hero ada di kanan bawah. Bentuk yang salah
	 * tempat hanya terlihat potongannya.
	 */
	focus?: { x: number; y: number; w: number; h: number } | null;
}

export interface TopologyEngine {
	setMode(mode: TopologyMode): void;
	setFocus(focus: { x: number; y: number; w: number; h: number } | null): void;
	destroy(): void;
}

type Vec3 = [number, number, number];
type Euler = [number, number, number];

interface TriGeometry {
	positions: Float32Array;
	normals: Float32Array;
	indices: Uint16Array;
}

interface LineGeometry {
	positions: Float32Array;
}

interface Part {
	geo: TriGeometry | LineGeometry;
	isLine: boolean;
	pos: Vec3;
	rot: Euler;
	emissive: number;
}

interface GpuGeometry {
	vao: WebGLVertexArrayObject;
	indexCount: number;
}

const TAU = Math.PI * 2;

/** Arah cahaya di ruang view (kanan, atas, ke arah penonton), ternormalisasi. */
const LIGHT: Vec3 = (() => {
	const l = Math.hypot(0.65, 0.9, 0.72);
	return [0.65 / l, 0.9 / l, 0.72 / l];
})();

/* ---------------------------------------------------------------- matriks */

function mat4Mul(a: Float32Array, b: Float32Array, out: Float32Array): Float32Array {
	for (let c = 0; c < 4; c++) {
		const b0 = b[c * 4];
		const b1 = b[c * 4 + 1];
		const b2 = b[c * 4 + 2];
		const b3 = b[c * 4 + 3];
		for (let r = 0; r < 4; r++) {
			out[c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
		}
	}
	return out;
}

/** Rotasi Euler urutan XYZ (Rx * Ry * Rz) + translasi; kolom-mayor. */
function mat4FromEuler(
	x: number,
	y: number,
	z: number,
	out: Float32Array,
	px = 0,
	py = 0,
	pz = 0
): Float32Array {
	const c1 = Math.cos(x);
	const s1 = Math.sin(x);
	const c2 = Math.cos(y);
	const s2 = Math.sin(y);
	const c3 = Math.cos(z);
	const s3 = Math.sin(z);
	out[0] = c2 * c3;
	out[4] = -c2 * s3;
	out[8] = s2;
	out[1] = c1 * s3 + s1 * s2 * c3;
	out[5] = c1 * c3 - s1 * s2 * s3;
	out[9] = -s1 * c2;
	out[2] = s1 * s3 - c1 * s2 * c3;
	out[6] = s1 * c3 + c1 * s2 * s3;
	out[10] = c1 * c2;
	out[3] = 0;
	out[7] = 0;
	out[11] = 0;
	out[12] = px;
	out[13] = py;
	out[14] = pz;
	out[15] = 1;
	return out;
}

function mat4Ortho(
	l: number,
	r: number,
	b: number,
	t: number,
	n: number,
	f: number,
	out: Float32Array
): Float32Array {
	out.fill(0);
	out[0] = 2 / (r - l);
	out[5] = 2 / (t - b);
	out[10] = -2 / (f - n);
	out[12] = -(r + l) / (r - l);
	out[13] = -(t + b) / (t - b);
	out[14] = -(f + n) / (f - n);
	out[15] = 1;
	return out;
}

function mat4LookAt(eye: Vec3, target: Vec3, up: Vec3, out: Float32Array): Float32Array {
	let zx = eye[0] - target[0];
	let zy = eye[1] - target[1];
	let zz = eye[2] - target[2];
	const zl = Math.hypot(zx, zy, zz) || 1;
	zx /= zl;
	zy /= zl;
	zz /= zl;
	let xx = up[1] * zz - up[2] * zy;
	let xy = up[2] * zx - up[0] * zz;
	let xz = up[0] * zy - up[1] * zx;
	const xl = Math.hypot(xx, xy, xz) || 1;
	xx /= xl;
	xy /= xl;
	xz /= xl;
	const yx = zy * xz - zz * xy;
	const yy = zz * xx - zx * xz;
	const yz = zx * xy - zy * xx;
	out[0] = xx;
	out[1] = yx;
	out[2] = zx;
	out[3] = 0;
	out[4] = xy;
	out[5] = yy;
	out[6] = zy;
	out[7] = 0;
	out[8] = xz;
	out[9] = yz;
	out[10] = zz;
	out[11] = 0;
	out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
	out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
	out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
	out[15] = 1;
	return out;
}

/* -------------------------------------------------------------- geometri */

function torus(R: number, r: number, tubular: number, radial: number): TriGeometry {
	const positions = new Float32Array((tubular + 1) * (radial + 1) * 3);
	const normals = new Float32Array(positions.length);
	const indices = new Uint16Array(tubular * radial * 6);
	let p = 0;
	for (let j = 0; j <= radial; j++) {
		const v = (j / radial) * TAU;
		const cv = Math.cos(v);
		const sv = Math.sin(v);
		for (let i = 0; i <= tubular; i++) {
			const u = (i / tubular) * TAU;
			const cu = Math.cos(u);
			const su = Math.sin(u);
			positions[p] = (R + r * cv) * cu;
			positions[p + 1] = (R + r * cv) * su;
			positions[p + 2] = r * sv;
			normals[p] = cv * cu;
			normals[p + 1] = cv * su;
			normals[p + 2] = sv;
			p += 3;
		}
	}
	let k = 0;
	for (let j = 0; j < radial; j++) {
		for (let i = 0; i < tubular; i++) {
			const a = j * (tubular + 1) + i;
			const b = a + tubular + 1;
			indices[k++] = a;
			indices[k++] = b;
			indices[k++] = a + 1;
			indices[k++] = b;
			indices[k++] = b + 1;
			indices[k++] = a + 1;
		}
	}
	return { positions, normals, indices };
}

function box(w: number, h: number, d: number): TriGeometry {
	const x = w / 2;
	const y = h / 2;
	const z = d / 2;
	const faces: [Vec3, Vec3[]][] = [
		[[0, 0, 1], [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]],
		[[0, 0, -1], [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]]],
		[[1, 0, 0], [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]]],
		[[-1, 0, 0], [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]]],
		[[0, 1, 0], [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]]],
		[[0, -1, 0], [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]]
	];
	const positions = new Float32Array(faces.length * 4 * 3);
	const normals = new Float32Array(positions.length);
	const indices = new Uint16Array(faces.length * 6);
	faces.forEach(([n, verts], f) => {
		verts.forEach((v, i) => {
			positions.set(v, (f * 4 + i) * 3);
			normals.set(n, (f * 4 + i) * 3);
		});
		const o = f * 4;
		indices.set([o, o + 1, o + 2, o, o + 2, o + 3], f * 6);
	});
	return { positions, normals, indices };
}

function boxEdges(w: number, h: number, d: number): LineGeometry {
	const x = w / 2;
	const y = h / 2;
	const z = d / 2;
	const v: Vec3[] = [
		[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z],
		[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]
	];
	const e: [number, number][] = [
		[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]
	];
	return lineEdges(v, e);
}

function lineEdges(v: Vec3[], e: [number, number][]): LineGeometry {
	const positions = new Float32Array(e.length * 6);
	e.forEach(([a, b], i) => {
		positions.set(v[a], i * 6);
		positions.set(v[b], i * 6 + 3);
	});
	return { positions };
}

/** Polihedron dengan normal per-muka; tepi = pasangan titik unik. */
function polyhedron(kind: 'octa' | 'icosa', radius: number): { tri: TriGeometry; edges: LineGeometry } {
	const t = (1 + Math.sqrt(5)) / 2;
	let v: Vec3[];
	let f: [number, number, number][];
	if (kind === 'octa') {
		v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
		f = [
			[0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2], [1, 2, 5], [1, 5, 3], [1, 3, 4], [1, 4, 2]
		];
	} else {
		v = [
			[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
			[0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
			[t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
		];
		f = [
			[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4],
			[11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
			[4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
		];
	}
	v = v.map((p) => {
		const l = Math.hypot(p[0], p[1], p[2]);
		return [(p[0] / l) * radius, (p[1] / l) * radius, (p[2] / l) * radius];
	});
	const positions = new Float32Array(f.length * 9);
	const normals = new Float32Array(f.length * 9);
	const indices = new Uint16Array(f.length * 3);
	const seen = new Set<string>();
	const e: [number, number][] = [];
	f.forEach(([a, b, c], i) => {
		const A = v[a];
		const B = v[b];
		const C = v[c];
		const ab: Vec3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
		const ac: Vec3 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
		let nx = ab[1] * ac[2] - ab[2] * ac[1];
		let ny = ab[2] * ac[0] - ab[0] * ac[2];
		let nz = ab[0] * ac[1] - ab[1] * ac[0];
		// Normalkan dan pastikan mengarah keluar (polihedron cembung berpusat di origin).
		const cx = (A[0] + B[0] + C[0]) / 3;
		const cy = (A[1] + B[1] + C[1]) / 3;
		const cz = (A[2] + B[2] + C[2]) / 3;
		if (nx * cx + ny * cy + nz * cz < 0) {
			nx = -nx;
			ny = -ny;
			nz = -nz;
		}
		const nl = Math.hypot(nx, ny, nz) || 1;
		const n: Vec3 = [nx / nl, ny / nl, nz / nl];
		[A, B, C].forEach((p, k) => {
			positions.set(p, (i * 3 + k) * 3);
			normals.set(n, (i * 3 + k) * 3);
		});
		indices.set([i * 3, i * 3 + 1, i * 3 + 2], i * 3);
		for (const [p, q] of [
			[a, b],
			[b, c],
			[c, a]
		]) {
			const key = p < q ? `${p}-${q}` : `${q}-${p}`;
			if (!seen.has(key)) {
				seen.add(key);
				e.push([p, q]);
			}
		}
	});
	return { tri: { positions, normals, indices }, edges: lineEdges(v, e) };
}

function cylinder(r: number, h: number, radial: number): { tri: TriGeometry; edges: LineGeometry } {
	const y = h / 2;
	const positions: number[] = [];
	const normals: number[] = [];
	const indices: number[] = [];
	for (let i = 0; i <= radial; i++) {
		const a = (i / radial) * TAU;
		const cx = Math.cos(a);
		const sz = Math.sin(a);
		positions.push(r * cx, -y, r * sz, r * cx, y, r * sz);
		normals.push(cx, 0, sz, cx, 0, sz);
	}
	for (let i = 0; i < radial; i++) {
		const b = i * 2;
		indices.push(b, b + 2, b + 1, b + 2, b + 3, b + 1);
	}
	for (const s of [1, -1]) {
		const base = positions.length / 3;
		positions.push(0, s * y, 0);
		normals.push(0, s, 0);
		for (let i = 0; i <= radial; i++) {
			const a = (i / radial) * TAU;
			positions.push(r * Math.cos(a), s * y, r * Math.sin(a));
			normals.push(0, s, 0);
		}
		for (let i = 0; i < radial; i++) {
			if (s > 0) indices.push(base, base + 1 + i + 1, base + 1 + i);
			else indices.push(base, base + 1 + i, base + 1 + i + 1);
		}
	}
	const ring: Vec3[] = [];
	for (let i = 0; i < radial; i++) {
		const a = (i / radial) * TAU;
		ring.push([r * Math.cos(a), y, r * Math.sin(a)], [r * Math.cos(a), -y, r * Math.sin(a)]);
	}
	const e: [number, number][] = [];
	for (let i = 0; i < radial; i++) {
		e.push([i * 2, ((i + 1) % radial) * 2], [i * 2 + 1, ((i + 1) % radial) * 2 + 1]);
	}
	return {
		tri: {
			positions: new Float32Array(positions),
			normals: new Float32Array(normals),
			indices: new Uint16Array(indices)
		},
		edges: lineEdges(ring, e)
	};
}

/** Tabung mengikuti kurva Catmull-Rom seragam melalui 3 titik. */
function tube(points: [Vec3, Vec3, Vec3], radius: number, tubular: number, radial: number): TriGeometry {
	const [P0, P1, P2] = points;
	const P3 = P2;
	const centers: Vec3[] = [];
	for (let i = 0; i <= tubular; i++) {
		const t = i / tubular;
		const t2 = t * t;
		const t3 = t2 * t;
		const c: Vec3 = [0, 0, 0];
		for (let k = 0; k < 3; k++) {
			c[k] =
				0.5 *
				(2 * P1[k] + (-P0[k] + P2[k]) * t + (2 * P0[k] - 5 * P1[k] + 4 * P2[k] - P3[k]) * t2 +
					(-P0[k] + 3 * P1[k] - 3 * P2[k] + P3[k]) * t3);
		}
		centers.push(c);
	}
	const positions = new Float32Array((tubular + 1) * (radial + 1) * 3);
	const normals = new Float32Array(positions.length);
	const indices = new Uint16Array(tubular * radial * 6);
	// Parallel transport frame
	let n: Vec3 = [0, 1, 0];
	let p = 0;
	for (let i = 0; i <= tubular; i++) {
		const a = centers[Math.max(0, i - 1)];
		const b = centers[Math.min(tubular, i + 1)];
		let tx = b[0] - a[0];
		let ty = b[1] - a[1];
		let tz = b[2] - a[2];
		const tl = Math.hypot(tx, ty, tz) || 1;
		tx /= tl;
		ty /= tl;
		tz /= tl;
		const dot = n[0] * tx + n[1] * ty + n[2] * tz;
		n = [n[0] - tx * dot, n[1] - ty * dot, n[2] - tz * dot];
		const nl = Math.hypot(n[0], n[1], n[2]);
		if (nl < 1e-5) n = [1, 0, 0];
		else n = [n[0] / nl, n[1] / nl, n[2] / nl];
		const bx: Vec3 = [ty * n[2] - tz * n[1], tz * n[0] - tx * n[2], tx * n[1] - ty * n[0]];
		const c = centers[i];
		for (let j = 0; j <= radial; j++) {
			const th = (j / radial) * TAU;
			const ct = Math.cos(th);
			const st = Math.sin(th);
			const nx = ct * n[0] + st * bx[0];
			const ny = ct * n[1] + st * bx[1];
			const nz = ct * n[2] + st * bx[2];
			positions[p] = c[0] + radius * nx;
			positions[p + 1] = c[1] + radius * ny;
			positions[p + 2] = c[2] + radius * nz;
			normals[p] = nx;
			normals[p + 1] = ny;
			normals[p + 2] = nz;
			p += 3;
		}
	}
	let k = 0;
	for (let j = 0; j < radial; j++) {
		for (let i = 0; i < tubular; i++) {
			const a = j * (tubular + 1) + i;
			const b = a + tubular + 1;
			indices[k++] = a;
			indices[k++] = b;
			indices[k++] = a + 1;
			indices[k++] = b;
			indices[k++] = b + 1;
			indices[k++] = a + 1;
		}
	}
	return { positions, normals, indices };
}

/* ----------------------------------------------------------------- shader */

const VERT_SCENE = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uViewProj;
uniform float uDepthNear;
uniform float uDepthRange;
out vec3 vNormal;
out float vDepth;
void main() {
	vec4 worldPos = uModel * vec4(aPosition, 1.0);
	vec4 viewPos = uView * worldPos;
	vNormal = mat3(uView) * mat3(uModel) * aNormal;
	vDepth = clamp((-viewPos.z - uDepthNear) / uDepthRange, 0.0, 1.0);
	gl_Position = uViewProj * worldPos;
}`;

const FRAG_SCENE = `#version 300 es
precision highp float;
in vec3 vNormal;
in float vDepth;
uniform vec3 uLightDir;
uniform float uEmissive;
out vec4 outColor;
void main() {
	float ndl = dot(normalize(vNormal), uLightDir);
	float shade = 0.5 + 0.5 * ndl;
	shade *= shade;
	float lum = clamp(0.06 + 0.78 * shade + uEmissive, 0.0, 1.0);
	outColor = vec4(lum, 0.0, vDepth, 1.0);
}`;

const VERT_LINE = `#version 300 es
layout(location = 0) in vec3 aPosition;
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uViewProj;
uniform float uDepthNear;
uniform float uDepthRange;
out float vDepth;
void main() {
	vec4 worldPos = uModel * vec4(aPosition, 1.0);
	vDepth = clamp((-((uView * worldPos).z) - uDepthNear) / uDepthRange, 0.0, 1.0);
	gl_Position = uViewProj * worldPos;
}`;

const FRAG_LINE = `#version 300 es
precision highp float;
in float vDepth;
out vec4 outColor;
void main() {
	outColor = vec4(0.0, 1.0, vDepth, 1.0);
}`;

const VERT_FULLSCREEN = `#version 300 es
out vec2 vUv;
void main() {
	vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
	vUv = (p + 1.0) * 0.5;
	gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG_TRAIL = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPrev;
uniform vec2 uCursor;
uniform float uAspect;
uniform float uDecay;
uniform float uStrength;
out vec4 outColor;
void main() {
	// Peluruhan dikurangi konstanta supaya nilai kecil benar-benar mencapai 0
	// (pada RGBA8, perkalian saja bisa tersangkut di sekitar 8..14/255).
	float prev = max(texture(uPrev, vUv).r * uDecay - 0.002, 0.0);
	vec2 d = vUv - uCursor;
	d.x *= uAspect;
	float splat = exp(-dot(d, d) * 220.0) * uStrength;
	outColor = vec4(clamp(prev + splat, 0.0, 1.0));
}`;

const FRAG_FIELD = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uTime;
uniform float uAspect;
out vec4 outColor;

float hash(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += vec2(dot(p, p + 45.32));
	return fract(p.x * p.y);
}
float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
		mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
		f.y
	);
}
float fbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	for (int i = 0; i < 4; i++) {
		v += a * noise(p);
		p = p * 2.03 + 17.0;
		a *= 0.5;
	}
	return v;
}
void main() {
	vec2 p = vUv * vec2(uAspect, 1.0) * 2.6;
	float t = uTime * 0.05;
	// Domain warp: koordinat digeser dua fBm lain yang bergerak berlawanan arah.
	vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
	float h = fbm(p + 1.9 * q + vec2(t * 0.6, -t * 0.4));
	outColor = vec4(h, 0.0, 0.0, 1.0);
}`;

const FRAG_SPLAT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
out vec4 outColor;
void main() {
	vec2 d = vUv - uPoint;
	d.x *= uAspect;
	vec3 base = texture(uTarget, vUv).xyz;
	outColor = vec4(base + uValue * exp(-dot(d, d) / uRadius), 1.0);
}`;

const FRAG_CURL = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
	float l = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
	float r = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
	float b = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
	float t = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
	outColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`;

const FRAG_VORTICITY = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uStrength;
uniform float uDt;
out vec4 outColor;
void main() {
	float l = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
	float r = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
	float b = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
	float t = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
	float c = texture(uCurl, vUv).x;
	// Vorticity confinement: F = omega * (d|omega|/dy, -d|omega|/dx), sumbu y ke atas.
	vec2 force = vec2(abs(t) - abs(b), abs(l) - abs(r));
	force /= length(force) + 0.0001;
	force *= uStrength * c;
	vec2 v = texture(uVelocity, vUv).xy + force * uDt;
	outColor = vec4(clamp(v, -1.0, 1.0), 0.0, 1.0);
}`;

const FRAG_ADVECT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform float uDt;
uniform float uDissipation;
out vec4 outColor;
void main() {
	vec2 coord = vUv - texture(uVelocity, vUv).xy * uDt;
	outColor = texture(uSource, coord) * uDissipation;
}`;

const FRAG_COMPOSITE = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tDye;
uniform sampler2D tField;
uniform vec2 uResolution;
uniform float uCell;
uniform float uGrid;
uniform float uSplit;
uniform float uFieldDensity;
uniform float uFlat;
uniform float uBodyFlat;
// Pita bentuk: dua busur lingkaran berbeda pusat, terukur dari referensi
// (fit least-squares galat 0.5..1.1 px, IoU 84%). xy = pusat, z = radius.
uniform vec4 uArcA;
uniform vec4 uArcB;
uniform float uBandOn;
uniform vec2 uFocusCenter;
// Irisan kiri-bawah: (y_mulai, lebar_tepi, kemiringan). Melengkapi pita utama
// di bagian bawah sel. Terukur: IoU gabungan 95.8%.
uniform vec3 uPaper;
uniform vec3 uNavy;
uniform vec3 uInk;
uniform vec3 uSignal;
uniform vec3 uGridLine;
uniform vec3 uForm;
out vec4 outColor;

float bayer2(vec2 a) {
	a = floor(mod(a, 2.0));
	return fract(a.x * 0.5 + a.y * a.y * 0.75);
}
float bayer4(vec2 a) {
	return bayer2(0.5 * a) * 0.25 + bayer2(a);
}
float bayer8(vec2 a) {
	return bayer4(0.5 * a) * 0.25 + bayer2(a);
}

vec3 ramp(float lum, float t) {
	// Halftone terurut: ink -> navy -> paper. Setiap sel Bayer memilih warna
	// tetangga sesuai luminansi, sehingga kerapatan titik = terang permukaan.
	if (uSplit > 0.0 && lum < uSplit) return lum / uSplit > t ? uNavy : uInk;
	float hi = uSplit >= 1.0 ? 1.0 : (lum - uSplit) / (1.0 - uSplit);
	return hi > t ? uPaper : uNavy;
}

void main() {
	vec2 fragPx = vUv * uResolution;
	vec2 cell = floor(fragPx / uCell);
	float t = bayer8(cell);
	vec4 scene = texture(tScene, vUv);
	float dye = texture(tDye, vUv).r;

	// Gradien jejak (per texel 128) melengkungkan garis grid dan badan objek.
	vec2 tx = vec2(1.0 / 128.0);
	vec2 grad = vec2(
		texture(tDye, vUv + vec2(tx.x, 0.0)).r - texture(tDye, vUv - vec2(tx.x, 0.0)).r,
		texture(tDye, vUv + vec2(0.0, tx.y)).r - texture(tDye, vUv - vec2(0.0, tx.y)).r
	);

	// Pita bentuk = bentuk DEPAN: di referensi ia bidang abu solid yang menimpa
	// medan dither maupun badan objek 3D.
	//
	// Parameter busur diukur pada referensi 1440x900. Di layar lain (mobile
	// 390x844) angka itu salah skala sehingga pita memenuhi seluruh layar.
	// Semua dikalikan faktor k = lebar_kanvas / 1440.
	float k = max(uResolution.x / 1440.0, 0.001);
	float cellTop = (uResolution.y / 900.0) * 61.0;
	float cellBot = min(uResolution.y, (uResolution.y / 900.0) * 481.0);
	vec2 acPx = vec2(fragPx.x, uResolution.y - fragPx.y);
	float dA = length(acPx - uArcA.xy * k) - uArcA.z * k;
	float dB = length(acPx - uArcB.xy * k) - uArcB.z * k;
	// Cermin pita: busur dipantulkan terhadap PUSAT JENDELA 3D, bukan lebar
	// kanvas. Memantulkan terhadap lebar kanvas menaruh salinannya di luar
	// jendela (terukur: pita tetap hanya satu baji).
	vec2 mirrorPx = vec2(2.0 * uFocusCenter.x - acPx.x, acPx.y);
	float dAm = length(mirrorPx - uArcA.xy * k) - uArcA.z * k;
	float dBm = length(mirrorPx - uArcB.xy * k) - uArcB.z * k;
	float bandR = step(0.0, dA) * step(dB, 0.0);
	float bandL = step(0.0, dAm) * step(dBm, 0.0);
	float inCell = step(cellTop, acPx.y) * step(acPx.y, cellBot);
	float band = max(bandR, bandL) * inCell * uBandOn;

	if (scene.a < 0.5) {
		vec3 bg = uPaper;
		float dens;
		if (uFlat > 0.5) {
			// Profil terukur per kolom 90px pada referensi: 25, 39, 39, 39, 39, 37,
			// 25, 16 (%). Medan memuncak di tengah dan mereda di KEDUA tepi.
			// Statis: tidak memakai grad/dye supaya pola dither tidak bergerak.
			float edgeL = smoothstep(0.0, 0.13, vUv.x);
			float edgeR = 1.0 - smoothstep(0.74, 0.97, vUv.x);
			dens = mix(0.20, 0.395, edgeL * edgeR);
			t = bayer8(cell);
		} else {
			vec2 g = mod(fragPx - grad * 768.0, uGrid);
			float grid = max(step(g.x, 1.0), step(g.y, 1.0));
			bg = mix(uPaper, uGridLine, grid * 0.45);
			// Medan fBm: titik navy jarang di "bukit" medan, reda di sekitar objek.
			vec2 o = vec2(10.0) / uResolution;
			float nearObject = max(
				max(texture(tScene, vUv + vec2(o.x, 0.0)).a, texture(tScene, vUv - vec2(o.x, 0.0)).a),
				max(texture(tScene, vUv + vec2(0.0, o.y)).a, texture(tScene, vUv - vec2(0.0, o.y)).a)
			);
			dens = smoothstep(0.47, 0.95, texture(tField, vUv).r) * uFieldDensity * (1.0 - nearObject);
		}
		dens -= 0.002;
		bg = mix(bg, uInk, step(t, dens));
		// Pita bentuk duduk di atas medan dither, bukan ikut dither: di
		// referensi ia bidang abu solid.
		bg = mix(bg, uForm, band);
		outColor = vec4(bg, 1.0);
		return;
	}

	vec2 bodyUv = clamp((cell + 0.5) * uCell / uResolution + grad * 0.06, vec2(0.0), vec2(1.0));
	vec4 body = texture(tScene, bodyUv);
	float lum = clamp(body.r + dye * 0.12, 0.0, 1.0);
	lum = mix(lum, lum * 0.6 + 0.4, body.b * 0.5);
	lum = min(lum, 0.9);
	vec3 col;
	if (uBodyFlat > 0.5) {
		// Gaya Aspen: siluet kertas dengan garis tepi ink; sisi gelap diberi titik jarang.
		float shade = clamp((0.42 - lum) * 1.6, 0.0, 0.55);
		col = mix(uPaper, uInk, step(t, shade - 0.002));
	} else {
		col = ramp(lum, t);
	}
	col = mix(col, uSignal, smoothstep(0.15, 0.85, dye) * 0.25);
	col = mix(col, uInk, scene.g);
	// Bentuk depan: menimpa badan objek juga (bukan terpotong geometri).
	col = mix(col, uForm, band);
	outColor = vec4(col, 1.0);
}`;

/* --------------------------------------------------------------- mesin */

interface Target {
	fbo: WebGLFramebuffer;
	tex: WebGLTexture;
}

type RenderTarget = Target & { rb: WebGLRenderbuffer | null };

function createProgram(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
	const compile = (type: number, src: string) => {
		const sh = gl.createShader(type);
		if (!sh) throw new Error('createShader gagal');
		gl.shaderSource(sh, src);
		gl.compileShader(sh);
		if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
			const log = gl.getShaderInfoLog(sh);
			gl.deleteShader(sh);
			throw new Error(`shader: ${log}`);
		}
		return sh;
	};
	const prog = gl.createProgram();
	if (!prog) throw new Error('createProgram gagal');
	const v = compile(gl.VERTEX_SHADER, vs);
	const f = compile(gl.FRAGMENT_SHADER, fs);
	gl.attachShader(prog, v);
	gl.attachShader(prog, f);
	gl.linkProgram(prog);
	gl.deleteShader(v);
	gl.deleteShader(f);
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
		const log = gl.getProgramInfoLog(prog);
		gl.deleteProgram(prog);
		throw new Error(`link: ${log}`);
	}
	return prog;
}

function uniformMap(gl: WebGL2RenderingContext, prog: WebGLProgram, names: string[]): Record<string, WebGLUniformLocation | null> {
	const out: Record<string, WebGLUniformLocation | null> = {};
	for (const n of names) out[n] = gl.getUniformLocation(prog, n);
	return out;
}

function createTarget(
	gl: WebGL2RenderingContext,
	w: number,
	h: number,
	filter: number,
	depth: boolean,
	half = false
): Target & { rb: WebGLRenderbuffer | null } {
	const tex = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, tex);
	gl.texImage2D(
		gl.TEXTURE_2D,
		0,
		half ? gl.RGBA16F : gl.RGBA8,
		w,
		h,
		0,
		gl.RGBA,
		half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
		null
	);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	const fbo = gl.createFramebuffer();
	gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
	gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
	let rb: WebGLRenderbuffer | null = null;
	if (depth) {
		rb = gl.createRenderbuffer();
		gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
		gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
		gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
	}
	gl.bindFramebuffer(gl.FRAMEBUFFER, null);
	return { fbo, tex, rb };
}

function resizeTarget(
	gl: WebGL2RenderingContext,
	t: Target & { rb: WebGLRenderbuffer | null },
	w: number,
	h: number,
	half = false
): void {
	gl.bindTexture(gl.TEXTURE_2D, t.tex);
	gl.texImage2D(
		gl.TEXTURE_2D,
		0,
		half ? gl.RGBA16F : gl.RGBA8,
		w,
		h,
		0,
		gl.RGBA,
		half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
		null
	);
	if (t.rb) {
		gl.bindRenderbuffer(gl.RENDERBUFFER, t.rb);
		gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
	}
}

const rgb = (hex: string): Vec3 => [
	parseInt(hex.slice(1, 3), 16) / 255,
	parseInt(hex.slice(3, 5), 16) / 255,
	parseInt(hex.slice(5, 7), 16) / 255
];

/**
 * Membuat mesin. Mengembalikan `null` bila WebGL2 tidak tersedia
 * (pemanggil menampilkan fallback SVG).
 */
export function createTopologyEngine(opts: TopologyEngineOptions): TopologyEngine | null {
	const gl = opts.canvas.getContext('webgl2', {
		alpha: false,
		antialias: false,
		depth: false,
		stencil: false,
		powerPreference: 'default'
	});
	if (!gl) return null;

	try {
		return buildEngine(gl, opts);
	} catch {
		return null;
	}
}

function buildEngine(gl: WebGL2RenderingContext, opts: TopologyEngineOptions): TopologyEngine {
	const { canvas, container } = opts;

	/* ------------------------------------------------------------ program */
	const sceneProg = createProgram(gl, VERT_SCENE, FRAG_SCENE);
	const lineProg = createProgram(gl, VERT_LINE, FRAG_LINE);
	const trailProg = createProgram(gl, VERT_FULLSCREEN, FRAG_TRAIL);
	const fieldProg = createProgram(gl, VERT_FULLSCREEN, FRAG_FIELD);
	const splatProg = createProgram(gl, VERT_FULLSCREEN, FRAG_SPLAT);
	const curlProg = createProgram(gl, VERT_FULLSCREEN, FRAG_CURL);
	const vortProg = createProgram(gl, VERT_FULLSCREEN, FRAG_VORTICITY);
	const advProg = createProgram(gl, VERT_FULLSCREEN, FRAG_ADVECT);
	const compProg = createProgram(gl, VERT_FULLSCREEN, FRAG_COMPOSITE);
	const sceneU = uniformMap(gl, sceneProg, ['uModel', 'uView', 'uViewProj', 'uDepthNear', 'uDepthRange', 'uLightDir', 'uEmissive']);
	const lineU = uniformMap(gl, lineProg, ['uModel', 'uView', 'uViewProj', 'uDepthNear', 'uDepthRange']);
	const trailU = uniformMap(gl, trailProg, ['uPrev', 'uCursor', 'uAspect', 'uDecay', 'uStrength']);
	const fieldU = uniformMap(gl, fieldProg, ['uTime', 'uAspect']);
	const splatU = uniformMap(gl, splatProg, ['uTarget', 'uAspect', 'uPoint', 'uValue', 'uRadius']);
	const curlU = uniformMap(gl, curlProg, ['uVelocity', 'uTexel']);
	const vortU = uniformMap(gl, vortProg, ['uVelocity', 'uCurl', 'uTexel', 'uStrength', 'uDt']);
	const advU = uniformMap(gl, advProg, ['uVelocity', 'uSource', 'uDt', 'uDissipation']);
	const compU = uniformMap(gl, compProg, [
		'tScene',
		'tDye',
		'tField',
		'uResolution',
		'uCell',
		'uGrid',
		'uSplit',
		'uFieldDensity',
		'uFlat',
		'uBodyFlat',
		'uPaper',
		'uNavy',
		'uInk',
		'uSignal',
		'uGridLine',
		'uForm',
		'uArcA',
		'uArcB',
		'uBandOn',
		'uFocusCenter',
	]);
	const emptyVao = gl.createVertexArray();
	if (!emptyVao) throw new Error('createVertexArray gagal');

	/* ----------------------------------------------------------- geometri */
	const part = (geo: TriGeometry | LineGeometry, pos: Vec3, rot: Euler, emissive: number): Part => ({
		geo,
		isLine: !('indices' in geo),
		pos,
		rot,
		emissive
	});

	const nodeGeo = box(0.22, 0.22, 0.22);
	const core = polyhedron('octa', 0.46);
	const hub = polyhedron('icosa', 0.58);

	const archRings: Part[] = [];
	const arch: Part[] = [];
	[
		{ r: 1.85, tube: 0.075, tiltX: 1.05, tiltZ: 0.22, e: 0 },
		{ r: 1.32, tube: 0.085, tiltX: -0.78, tiltZ: 0.55, e: 0.14 },
		{ r: 0.82, tube: 0.09, tiltX: 0.42, tiltZ: -0.82, e: 0.28 }
	].forEach((s) => {
		const p = part(torus(s.r, s.tube, 72, 20), [0, 0, 0], [s.tiltX, 0, s.tiltZ], s.e);
		archRings.push(p);
		arch.push(p);
	});
	const coreMesh = part(core.tri, [0, 0, 0], [0, 0, 0], 0.28);
	arch.push(coreMesh, part(core.edges, [0, 0, 0], [0, 0, 0], 0.28));
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * TAU;
		arch.push(part(nodeGeo, [Math.cos(a) * 1.85, Math.sin(a) * 0.45, Math.sin(a) * 1.85], [0, 0, 0], 0.14));
	}

	const telemetry: Part[] = [];
	const hubMesh = part(hub.tri, [0, 0, 0], [0, 0, 0], 0.28);
	telemetry.push(hubMesh, part(hub.edges, [0, 0, 0], [0, 0, 0], 0.28));
	[-1.25, -0.62, 0, 0.62, 1.25].forEach((off, i) => {
		const y = off * 0.72;
		const z = (i % 2 === 0 ? 1 : -1) * 0.55;
		const e = i % 2 === 0 ? 0 : 0.14;
		telemetry.push(
			part(
				tube(
					[
						[-2.1, y * 1.15, z],
						[-1.15, y * 0.55, z * 0.45],
						[-0.35, 0, 0]
					],
					0.055,
					24,
					10
				),
				[0, 0, 0],
				[0, 0, 0],
				e
			),
			part(nodeGeo, [-2.1, y * 1.15, z], [0, 0, 0], 0.14)
		);
	});
	const db = cylinder(0.38, 0.72, 20);
	[
		[0.74, 0],
		[-0.74, 0.14]
	].forEach(([yOff, e]) => {
		const pos: Vec3 = [1.65, yOff, 0];
		telemetry.push(
			part(db.tri, pos, [0, 0, 0], e),
			part(db.edges, pos, [0, 0, 0], e),
			part(
				tube(
					[
						[0.35, 0, 0],
						[1.0, yOff * 0.6, 0],
						[1.65, yOff, 0]
					],
					0.06,
					16,
					10
				),
				[0, 0, 0],
				[0, 0, 0],
				0.28
			)
		);
	});

	const k8s: Part[] = [];
	const slab = box(2.1, 0.34, 1.45);
	const slabEdges = boxEdges(2.1, 0.34, 1.45);
	[
		[0.85, 0.28],
		[0, 0.14],
		[-0.85, 0]
	].forEach(([y, e]) => {
		const pos: Vec3 = [0, y, 0];
		k8s.push(part(slab, pos, [0, 0, 0], e), part(slabEdges, pos, [0, 0, 0], e));
	});
	const rolloutRing = part(torus(1.85, 0.06, 72, 16), [0, 0, 0], [Math.PI / 2, 0, 0], 0);
	k8s.push(rolloutRing);
	const podGeo = box(0.18, 0.18, 0.18);
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * TAU;
		k8s.push(part(podGeo, [Math.cos(a) * 1.85, 0, Math.sin(a) * 1.85], [0, 0, 0], 0.28));
	}

	/* ---------------------------------------------------------------- spine
	 * Menara balok bergeser ("spine"), diturunkan dari rancangan siluet 2D di
	 * design/form3/ — bukan dari menumpuk primitif lalu berharap terbaca.
	 *
	 * Pelajaran dari kegagalan sebelumnya, semuanya terukur:
	 *  - tube()/garis tipis lenyap di dither 2px karena tidak punya garis tepi
	 *    (scene.g) dan menghadap cahaya jadi hampir putih seperti kertas;
	 *  - rantai kubus kecil terbaca sebagai butiran, bukan bentuk;
	 *  - bentuk simetris kiri-kanan tidak memperlihatkan putaran sama sekali
	 *    (diuji: I-orbital 1.0, J-ribbon 0.5 beda cermin).
	 *
	 * Karena itu bentuk ini memakai BALOK PADAT (antar muka box + boxEdges,
	 * punya sisi gelap tegas) dan ASIMETRIS: tiap lantai bergeser ke satu sisi,
	 * jadi putaran terbaca (uji siluet: beda cermin 9.0).
	 */
	const spine: Part[] = [];
	{
		const N = 7;
		const TOP_Y = 1.55;
		const BOT_Y = -1.55;
		for (let i = 0; i < N; i++) {
			const t = i / (N - 1);
			const h = (TOP_Y - BOT_Y) / N;
			const y = BOT_Y + (i + 0.5) * h;
			const w = 1.5 * (1 - 0.42 * t);
			const d = 0.92 * (1 - 0.34 * t);
			// Geser progresif: inilah sumber asimetri, jadi putaran terlihat.
			const ox = Math.sin(t * 2.2) * 0.36;
			const oz = Math.cos(t * 1.7) * 0.16;
			// Puntir pelan per lantai supaya tidak terlihat seperti tumpukan rapi.
			const ry = t * 0.95;
			const geo = box(w, h * 0.9, d);
			const edges = boxEdges(w, h * 0.9, d);
			const pos: Vec3 = [ox, y, oz];
			const rot: Euler = [0, ry, 0];
			spine.push(part(geo, pos, rot, 0.16 + t * 0.14), part(edges, pos, rot, 0.16 + t * 0.14));
		}
		// Puncak: oktahedron kecil sebagai penutup, bukan bola.
		const cap = polyhedron('octa', 0.3);
		spine.push(
			part(cap.tri, [Math.sin(2.2) * 0.36, TOP_Y + 0.2, Math.cos(1.7) * 0.16], [0, 0.95, 0], 0.32),
			part(cap.edges, [Math.sin(2.2) * 0.36, TOP_Y + 0.2, Math.cos(1.7) * 0.16], [0, 0.95, 0], 0.32)
		);
		// Poros tipis di tengah: memberi arah putaran tanpa mengandalkan garis.
		const shaft = box(0.09, TOP_Y - BOT_Y + 0.3, 0.09);
		const shaftE = boxEdges(0.09, TOP_Y - BOT_Y + 0.3, 0.09);
		spine.push(part(shaft, [0, 0, 0], [0, 0, 0], 0.16), part(shaftE, [0, 0, 0], [0, 0, 0], 0.16));
	}

	/* ------------------------------------------------- unggah geometri ke GPU */
	const gpuCache = new Map<TriGeometry | LineGeometry, GpuGeometry>();
	const gpu = (geo: TriGeometry | LineGeometry): GpuGeometry => {
		const hit = gpuCache.get(geo);
		if (hit) return hit;
		const vao = gl.createVertexArray();
		if (!vao) throw new Error('createVertexArray gagal');
		gl.bindVertexArray(vao);
		const vbo = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
		gl.enableVertexAttribArray(0);
		if ('indices' in geo) {
			gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);
			gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
			const nbo = gl.createBuffer();
			gl.bindBuffer(gl.ARRAY_BUFFER, nbo);
			gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);
			gl.enableVertexAttribArray(1);
			gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
			const ibo = gl.createBuffer();
			gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
			gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);
			gl.bindVertexArray(null);
			const g: GpuGeometry = { vao, indexCount: geo.indices.length };
			gpuCache.set(geo, g);
			return g;
		}
		gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);
		gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
		gl.bindVertexArray(null);
		const g: GpuGeometry = { vao, indexCount: geo.positions.length / 3 };
		gpuCache.set(geo, g);
		return g;
	};
	for (const p of [...arch, ...telemetry, ...k8s]) gpu(p.geo);

	/* -------------------------------------------------------------- target */
	let sceneTarget = createTarget(gl, 4, 4, gl.NEAREST, true);
	const TRAIL = 128;
	let trailA = createTarget(gl, TRAIL, TRAIL, gl.LINEAR, false);
	let trailB = createTarget(gl, TRAIL, TRAIL, gl.LINEAR, false);
	let trailRead = trailA;
	let trailWrite = trailB;
	// Medan fBm (1/4 resolusi) dan fluida gaya Aspen (kecepatan 1/7, pewarna 1/3 resolusi).
	let fieldW = 4;
	let fieldH = 4;
	let fieldTarget = createTarget(gl, 4, 4, gl.LINEAR, false);
	const halfFloatOk =
		Boolean(gl.getExtension('EXT_color_buffer_float')) || Boolean(gl.getExtension('EXT_color_buffer_half_float'));
	interface Fluid {
		w: number;
		h: number;
		dw: number;
		dh: number;
		vel: RenderTarget[];
		dye: RenderTarget[];
		curl: RenderTarget;
	}
	let fluid: Fluid | null = null;
	const rebuildFluid = (w: number, h: number) => {
		if (!halfFloatOk) return;
		if (fluid) {
			for (const t of [...fluid.vel, ...fluid.dye, fluid.curl]) {
				gl.deleteFramebuffer(t.fbo);
				gl.deleteTexture(t.tex);
			}
		}
		const fw = Math.max(8, Math.round(w / 7));
		const fh = Math.max(8, Math.round(h / 7));
		const dw = Math.max(16, Math.round(w / 3));
		const dh = Math.max(16, Math.round(h / 3));
		const vel = createTarget(gl, fw, fh, gl.LINEAR, false, true);
		gl.bindFramebuffer(gl.FRAMEBUFFER, vel.fbo);
		if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
			gl.deleteFramebuffer(vel.fbo);
			gl.deleteTexture(vel.tex);
			fluid = null;
			return;
		}
		fluid = {
			w: fw,
			h: fh,
			dw,
			dh,
			vel: [vel, createTarget(gl, fw, fh, gl.LINEAR, false, true)],
			dye: [createTarget(gl, dw, dh, gl.LINEAR, false, true), createTarget(gl, dw, dh, gl.LINEAR, false, true)],
			curl: createTarget(gl, fw, fh, gl.NEAREST, false, true)
		};
	};

	/* -------------------------------------------------------------- kamera */
	const FRUSTUM = 4.3;
	const eye: Vec3 = [5.2, 4.3, 5.8];
	const dist = Math.hypot(eye[0], eye[1], eye[2]);
	const view = mat4LookAt(eye, [0, 0, 0], [0, 1, 0], new Float32Array(16));
	const viewProj = new Float32Array(16);
	const proj = new Float32Array(16);

	/** Kotak batas geometri sebuah mode, untuk menempatkannya di kotak fokus. */
	type Box3 = { xLo: number; xHi: number; yLo: number; yHi: number; zLo: number; zHi: number };
	const boundsCache = new Map<TopologyMode, Box3>();
	const modelBounds = (m: TopologyMode): Box3 => {
		const hit = boundsCache.get(m);
		if (hit) return hit;
		const b: Box3 = { xLo: Infinity, xHi: -Infinity, yLo: Infinity, yHi: -Infinity, zLo: Infinity, zHi: -Infinity };
		for (const p of groups[m]) {
			const arr = p.geo.positions;
			for (let i = 0; i < arr.length; i += 3) {
				const x = arr[i] + p.pos[0];
				const y = arr[i + 1] + p.pos[1];
				const z = arr[i + 2] + p.pos[2];
				if (x < b.xLo) b.xLo = x;
				if (x > b.xHi) b.xHi = x;
				if (y < b.yLo) b.yLo = y;
				if (y > b.yHi) b.yHi = y;
				if (z < b.zLo) b.zLo = z;
				if (z > b.zHi) b.zHi = z;
			}
		}
		if (!Number.isFinite(b.xLo)) {
			b.xLo = -0.5; b.xHi = 0.5; b.yLo = -0.5; b.yHi = 0.5; b.zLo = -0.5; b.zHi = 0.5;
		}
		boundsCache.set(m, b);
		return b;
	};

	/* --------------------------------------------------------------- state */
	const groups: Record<TopologyMode, Part[]> = { arch, telemetry, k8s, spine };

	/**
	 * Kotak fokus dalam koordinat CSS viewport. Bentuk digeser & diskalakan
	 * supaya duduk di dalam kotak ini, bukan di tengah layar.
	 */
	let focus = opts.focus ?? null;
	/** Setengah lebar/tinggi pandangan ortografis, diisi updateSize. */
	let viewportHalfW = 1;
	let viewportHalfH = 1;
	let mode: TopologyMode = opts.mode;
	let width = 1;
	let height = 1;
	let dpr = 1;

	const updateSize = () => {
		const rect = container.getBoundingClientRect();
		width = Math.max(240, Math.round(rect.width));
		height = Math.max(220, Math.round(rect.height));
		dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		resizeTarget(gl, sceneTarget, canvas.width, canvas.height);
		fieldW = Math.max(16, Math.round(canvas.width / 4));
		fieldH = Math.max(16, Math.round(canvas.height / 4));
		resizeTarget(gl, fieldTarget, fieldW, fieldH);
		rebuildFluid(canvas.width, canvas.height);

		const aspect = width / height;
		// Ortografis lama: horizontal = FRUSTUM * aspect. Di layar portrait
		// (390x844, aspect 0,46) itu menyempitkan pandangan ke 1,99 unit dunia,
		// sehingga objek 3D membengkak dan terpotong melewati tepi layar.
		// Sekarang horizontal tidak pernah lebih sempit dari FRUSTUM * 0,65:
		// di desktop (aspect 1,6) hasilnya identik dengan sebelumnya, di
		// portrait objek tampil utuh dengan proporsi yang sama.
		const halfW = Math.max((FRUSTUM * aspect) / 2, (FRUSTUM * 0.65) / 2);
		const halfH = halfW / aspect;
		mat4Ortho(-halfW, halfW, -halfH, halfH, 0.1, 40, proj);
		mat4Mul(proj, view, viewProj);

		viewportHalfW = halfW;
		viewportHalfH = halfH;
		gl.useProgram(trailProg);
		gl.uniform1f(trailU.uAspect, aspect);
		gl.useProgram(fieldProg);
		gl.uniform1f(fieldU.uAspect, aspect);
		gl.useProgram(splatProg);
		gl.uniform1f(splatU.uAspect, aspect);
		gl.useProgram(compProg);
		gl.uniform2f(compU.uResolution, canvas.width, canvas.height);
		gl.uniform1f(compU.uCell, Math.max(2, Math.round(2 * dpr)));
		gl.uniform1f(compU.uGrid, 0);
	};
	updateSize();
	const ro = new ResizeObserver(updateSize);
	ro.observe(container);

	/* -------------------------------------------------------------- pointer */
	let pointerX = 0;
	let pointerY = 0;
	let cursorUvX = 0.5;
	let cursorUvY = 0.5;
	let impulse = 0;
	let lastUvX = 0.5;
	let lastUvY = 0.5;
	let pointerInside = false;
	const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
	const splats: { x: number; y: number; dx: number; dy: number }[] = [];
	const onPointerMove = (e: PointerEvent) => {
		const r = container.getBoundingClientRect();
		const nx = (e.clientX - r.left) / Math.max(1, r.width);
		const ny = (e.clientY - r.top) / Math.max(1, r.height);
		cursorUvX = clamp(nx, 0, 1);
		cursorUvY = clamp(1 - ny, 0, 1);
		pointerX = (nx - 0.5) * 2;
		pointerY = (ny - 0.5) * 2;
		impulse = 0.6;
		// Gaya fluida = perpindahan kursor per event; dibatasi agar antrean tidak membengkak.
		if (pointerInside) {
			splats.push({
				x: cursorUvX,
				y: cursorUvY,
				dx: clamp((cursorUvX - lastUvX) * 14, -1.2, 1.2),
				dy: clamp((cursorUvY - lastUvY) * 14, -1.2, 1.2)
			});
			if (splats.length > 6) splats.splice(0, splats.length - 6);
		}
		lastUvX = cursorUvX;
		lastUvY = cursorUvY;
		pointerInside = true;
	};
	const onPointerLeave = () => {
		pointerX = 0;
		pointerY = 0;
		pointerInside = false;
	};
	container.addEventListener('pointermove', onPointerMove, { passive: true });
	container.addEventListener('pointerleave', onPointerLeave, { passive: true });

	/* ------------------------------------------------------- loop & siklus */
	let rafId = 0;
	let inView = true;
	let lastTime = performance.now();
	let elapsed = 0;
	let tiltX = 0;
	let tiltY = 0;
	let destroyed = false;
	const root = new Float32Array(16);
	const local = new Float32Array(16);
	const world = new Float32Array(16);

	const io = new IntersectionObserver(
		(entries) => {
			inView = entries[0]?.isIntersecting ?? true;
			if (inView && !document.hidden) start();
		},
		{ threshold: 0.05 }
	);
	io.observe(container);
	const onVisibility = () => {
		if (!document.hidden && inView) start();
	};
	document.addEventListener('visibilitychange', onVisibility);

	const start = () => {
		if (rafId || destroyed) return;
		lastTime = performance.now();
		rafId = requestAnimationFrame(renderFrame);
	};

	const renderFrame = (now: number) => {
		rafId = 0;
		if (destroyed || !inView || document.hidden) return;

		const dt = Math.min((now - lastTime) / 1000, 0.05);
		lastTime = now;
		elapsed += dt;
		const steps = dt * 60;
		const damp = 1 - Math.exp(-7.5 * dt);
		tiltX += (pointerY * 0.24 - tiltX) * damp;
		tiltY += (pointerX * 0.34 - tiltY) * damp;
		// Lattice: putaran PENUH seperti permintaan pemilik ("3D putar-putar
		// besar di tengah"). Bentuknya simetris radial, jadi aman di semua
		// sudut — berbeda dengan gapura yang pecah di atas ~25 derajat.
		const yaw = elapsed * 0.26;
		mat4FromEuler(tiltX, yaw + tiltY, 0, root);
		if (focus) {
			/* Tempatkan bentuk di dalam kotak fokus (jendela 3D).
			 *
			 * Kamera memakai lookAt, jadi sumbu dunia BUKAN sumbu layar. Semua
			 * dihitung lewat proyeksi sebenarnya, bukan asumsi sumbu.
			 *
			 * Kunci: viewProj bersifat affine dengan w = 1 (ortografis), jadi
			 * pergeseran NDC berbanding lurus dengan pergeseran dunia:
			 *   d_ndc.x * halfW = d_world . right
			 *   d_ndc.y * halfH = d_world . up
			 * Terjemahan root diterapkan di ruang dunia (tidak ikut skala),
			 * jadi cukup satu langkah: geser sebesar selisih NDC.
			 */
			const b = modelBounds(mode);
			const cxw = (b.xLo + b.xHi) / 2;
			const cyw = (b.yLo + b.yHi) / 2;
			const czw = (b.zLo + b.zHi) / 2;

			// Rotasi murni dulu (belum diskalakan) untuk mengukur extents NDC.
			mat4FromEuler(tiltX, yaw + tiltY, 0, root);
			let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
			for (let xi = 0; xi < 2; xi++) {
				for (let yi = 0; yi < 2; yi++) {
					for (let zi = 0; zi < 2; zi++) {
						const px = (xi ? b.xHi : b.xLo) - cxw;
						const py = (yi ? b.yHi : b.yLo) - cyw;
						const pz = (zi ? b.zHi : b.zLo) - czw;
						const wx = root[0] * px + root[4] * py + root[8] * pz + cxw;
						const wy = root[1] * px + root[5] * py + root[9] * pz + cyw;
						const wz = root[2] * px + root[6] * py + root[10] * pz + czw;
						const ndcX = viewProj[0] * wx + viewProj[4] * wy + viewProj[8] * wz + viewProj[12];
						const ndcY = viewProj[1] * wx + viewProj[5] * wy + viewProj[9] * wz + viewProj[13];
						if (ndcX < minX) minX = ndcX;
						if (ndcX > maxX) maxX = ndcX;
						if (ndcY < minY) minY = ndcY;
						if (ndcY > maxY) maxY = ndcY;
					}
				}
			}
			const ndcW = Math.max(1e-4, maxX - minX);
			const ndcH = Math.max(1e-4, maxY - minY);

			// Kotak tujuan di NDC, margin 8%.
			const vw = Math.max(1, width);
			const vh = Math.max(1, height);
			const nx0 = -1 + (focus.x / vw) * 2;
			const nx1 = -1 + ((focus.x + focus.w) / vw) * 2;
			const ny1 = 1 - (focus.y / vh) * 2;
			const ny0 = 1 - ((focus.y + focus.h) / vh) * 2;
			// 1.45 = bentuk SENGAJA melebihi jendela (permintaan pemilik: "besar,
			// keluar dari jendela"). Nilai <1 akan mengecilkannya ke dalam bingkai.
			const scale = Math.min(((nx1 - nx0) * 1.45) / ndcW, ((ny1 - ny0) * 1.45) / ndcH);

			// Skala diterapkan ke 3 kolom basis (rotasi tetap ortogonal).
			for (let c = 0; c < 3; c++) {
				for (let r = 0; r < 3; r++) root[c * 4 + r] *= scale;
			}

			/* Selisih NDC HARUS dihitung SETELAH skala.
			 * Mengukur sebelum skala membuat pusat meleset (terukur 29px),
			 * karena titik asal kamera tidak ikut terskala bersama model. */
			const mX = root[0] * cxw + root[4] * cyw + root[8] * czw;
			const mY = root[1] * cxw + root[5] * cyw + root[9] * czw;
			const mZ = root[2] * cxw + root[6] * cyw + root[10] * czw;
			const scaledCx = viewProj[0] * mX + viewProj[4] * mY + viewProj[8] * mZ + viewProj[12];
			const scaledCy = viewProj[1] * mX + viewProj[5] * mY + viewProj[9] * mZ + viewProj[13];
			const dNdcX = (nx0 + nx1) / 2 - scaledCx;
			const dNdcY = (ny0 + ny1) / 2 - scaledCy;

			// Geser dalam bidang kamera: right/up dibaca dari matriks view.
			const rX = view[0], rY = view[4], rZ = view[8];
			const uX = view[1], uY = view[5], uZ = view[9];
			const tX = dNdcX * viewportHalfW;
			const tY = dNdcY * viewportHalfH;
			// Terjemahan root DITAMBAHKAN ke hasil rotasi*skala, jadi tidak
			// boleh dikurangi pusat lagi (versi sebelumnya mengurangkan mX,
			// sehingga pusat bentuk ditarik kembali ke titik asal).
			root[12] = rX * tX + uX * tY;
			root[13] = rY * tX + uY * tY;
			root[14] = rZ * tX + uZ * tY;
		}

		const parts = groups[mode];
		if (mode === 'arch') {
			archRings[0].rot[2] = 0.22 + elapsed * 0.14;
			archRings[1].rot[1] = elapsed * -0.22;
			archRings[2].rot[0] = 0.42 + elapsed * 0.18;
			coreMesh.rot[1] = -elapsed * 0.45;
		} else if (mode === 'telemetry') {
			hubMesh.rot[1] = elapsed * 0.4;
			hubMesh.rot[2] = Math.sin(elapsed * 0.8) * 0.12;
		} else {
			rolloutRing.rot[2] = elapsed * 0.35;
		}

		// Pass 1: scene -> FBO
		gl.bindFramebuffer(gl.FRAMEBUFFER, sceneTarget.fbo);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		gl.enable(gl.DEPTH_TEST);
		gl.disable(gl.BLEND);
		gl.disable(gl.CULL_FACE);

		const setCommon = (u: typeof sceneU) => {
			gl.uniformMatrix4fv(u.uView, false, view);
			gl.uniformMatrix4fv(u.uViewProj, false, viewProj);
			gl.uniform1f(u.uDepthNear, dist - 2.4);
			gl.uniform1f(u.uDepthRange, 4.8);
		};

		gl.useProgram(sceneProg);
		setCommon(sceneU);
		gl.uniform3f(sceneU.uLightDir, LIGHT[0], LIGHT[1], LIGHT[2]);
		gl.enable(gl.POLYGON_OFFSET_FILL);
		gl.polygonOffset(1, 1);
		for (const p of parts) {
			if (p.isLine) continue;
			mat4FromEuler(p.rot[0], p.rot[1], p.rot[2], local, p.pos[0], p.pos[1], p.pos[2]);
			mat4Mul(root, local, world);
			gl.uniformMatrix4fv(sceneU.uModel, false, world);
			gl.uniform1f(sceneU.uEmissive, p.emissive);
			const g = gpu(p.geo);
			gl.bindVertexArray(g.vao);
			gl.drawElements(gl.TRIANGLES, g.indexCount, gl.UNSIGNED_SHORT, 0);
		}
		gl.disable(gl.POLYGON_OFFSET_FILL);

		gl.useProgram(lineProg);
		setCommon(lineU);
		for (const p of parts) {
			if (!p.isLine) continue;
			mat4FromEuler(p.rot[0], p.rot[1], p.rot[2], local, p.pos[0], p.pos[1], p.pos[2]);
			mat4Mul(root, local, world);
			gl.uniformMatrix4fv(lineU.uModel, false, world);
			const g = gpu(p.geo);
			gl.bindVertexArray(g.vao);
			gl.drawArrays(gl.LINES, 0, g.indexCount);
		}
		gl.bindVertexArray(emptyVao);

		// Pass 2: medan fBm (1/4 resolusi)
		gl.disable(gl.DEPTH_TEST);
		gl.bindFramebuffer(gl.FRAMEBUFFER, fieldTarget.fbo);
		gl.viewport(0, 0, fieldW, fieldH);
		gl.useProgram(fieldProg);
		gl.uniform1f(fieldU.uTime, elapsed);
		gl.drawArrays(gl.TRIANGLES, 0, 3);

		// Pass 3: fluida gaya Aspen — splat, curl, vorticity, adveksi kecepatan, adveksi pewarna
		let dyeTex: WebGLTexture;
		if (fluid) {
			const f = fluid;
			const aspect = width / height;
			gl.useProgram(splatProg);
			for (const sp of splats) {
				// Kecepatan: baca vel[0], tulis vel[1], lalu tukar (tidak boleh baca+tulis tekstur yang sama).
				gl.bindFramebuffer(gl.FRAMEBUFFER, f.vel[1].fbo);
				gl.viewport(0, 0, f.w, f.h);
				gl.activeTexture(gl.TEXTURE0);
				gl.bindTexture(gl.TEXTURE_2D, f.vel[0].tex);
				gl.uniform1i(splatU.uTarget, 0);
				gl.uniform2f(splatU.uPoint, sp.x, sp.y);
				gl.uniform3f(splatU.uValue, sp.dx, sp.dy, 0);
				gl.uniform1f(splatU.uRadius, 0.0025);
				gl.drawArrays(gl.TRIANGLES, 0, 3);
				f.vel = [f.vel[1], f.vel[0]];
				// Pewarna: baca dye[0], tulis dye[1], lalu tukar.
				gl.bindFramebuffer(gl.FRAMEBUFFER, f.dye[1].fbo);
				gl.viewport(0, 0, f.dw, f.dh);
				gl.activeTexture(gl.TEXTURE0);
				gl.bindTexture(gl.TEXTURE_2D, f.dye[0].tex);
				gl.uniform1i(splatU.uTarget, 0);
				gl.uniform2f(splatU.uPoint, sp.x, sp.y);
				gl.uniform3f(splatU.uValue, 0.9, 0, 0);
				gl.uniform1f(splatU.uRadius, 0.0012);
				gl.drawArrays(gl.TRIANGLES, 0, 3);
				f.dye = [f.dye[1], f.dye[0]];
			}
			splats.length = 0;

			gl.viewport(0, 0, f.w, f.h);
			gl.useProgram(curlProg);
			gl.bindFramebuffer(gl.FRAMEBUFFER, f.curl.fbo);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, f.vel[0].tex);
			gl.uniform1i(curlU.uVelocity, 0);
			gl.uniform2f(curlU.uTexel, 1 / f.w, 1 / f.h);
			gl.drawArrays(gl.TRIANGLES, 0, 3);

			gl.useProgram(vortProg);
			gl.bindFramebuffer(gl.FRAMEBUFFER, f.vel[1].fbo);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, f.vel[0].tex);
			gl.activeTexture(gl.TEXTURE1);
			gl.bindTexture(gl.TEXTURE_2D, f.curl.tex);
			gl.uniform1i(vortU.uVelocity, 0);
			gl.uniform1i(vortU.uCurl, 1);
			gl.uniform2f(vortU.uTexel, 1 / f.w, 1 / f.h);
			gl.uniform1f(vortU.uStrength, 30);
			gl.uniform1f(vortU.uDt, dt);
			gl.drawArrays(gl.TRIANGLES, 0, 3);

			gl.useProgram(advProg);
			gl.bindFramebuffer(gl.FRAMEBUFFER, f.vel[0].fbo);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, f.vel[1].tex);
			gl.activeTexture(gl.TEXTURE1);
			gl.bindTexture(gl.TEXTURE_2D, f.vel[1].tex);
			gl.uniform1i(advU.uVelocity, 0);
			gl.uniform1i(advU.uSource, 1);
			gl.uniform1f(advU.uDt, dt);
			gl.uniform1f(advU.uDissipation, 1 / (1 + dt * 3));
			gl.drawArrays(gl.TRIANGLES, 0, 3);

			gl.bindFramebuffer(gl.FRAMEBUFFER, f.dye[1].fbo);
			gl.viewport(0, 0, f.dw, f.dh);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, f.vel[0].tex);
			gl.activeTexture(gl.TEXTURE1);
			gl.bindTexture(gl.TEXTURE_2D, f.dye[0].tex);
			gl.uniform1i(advU.uVelocity, 0);
			gl.uniform1i(advU.uSource, 1);
			gl.uniform1f(advU.uDt, dt);
			gl.uniform1f(advU.uDissipation, 1 / (1 + dt * 0.7));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			f.dye = [f.dye[1], f.dye[0]];
			dyeTex = f.dye[0].tex;
		} else {
			// Cadangan tanpa RGBA16F: jejak peluruhan sederhana 128x128.
			for (const sp of splats) {
				cursorUvX = sp.x;
				cursorUvY = sp.y;
				impulse = 0.6;
			}
			splats.length = 0;
			gl.bindFramebuffer(gl.FRAMEBUFFER, trailWrite.fbo);
			gl.viewport(0, 0, TRAIL, TRAIL);
			gl.useProgram(trailProg);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, trailRead.tex);
			gl.uniform1i(trailU.uPrev, 0);
			gl.uniform2f(trailU.uCursor, cursorUvX, cursorUvY);
			gl.uniform1f(trailU.uDecay, Math.pow(0.965, steps));
			gl.uniform1f(trailU.uStrength, impulse);
			impulse *= Math.pow(0.7, steps);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			[trailRead, trailWrite] = [trailWrite, trailRead];
			dyeTex = trailRead.tex;
		}

		// Pass 4: Bayer halftone -> layar
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.useProgram(compProg);
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, sceneTarget.tex);
		gl.activeTexture(gl.TEXTURE1);
		gl.bindTexture(gl.TEXTURE_2D, dyeTex);
		gl.activeTexture(gl.TEXTURE2);
		gl.bindTexture(gl.TEXTURE_2D, fieldTarget.tex);
		gl.uniform1i(compU.tScene, 0);
		gl.uniform1i(compU.tDye, 1);
		gl.uniform1i(compU.tField, 2);
		gl.drawArrays(gl.TRIANGLES, 0, 3);

		rafId = requestAnimationFrame(renderFrame);
	};

	/* ---------------------------------------------------- konstanta layar */
	gl.useProgram(compProg);
	// Palet terukur dari referensi: ink #232323, abu bentuk #d9d9d9, mint #a1ffcb.
	gl.uniform3fv(compU.uPaper, rgb('#ffffff'));
	gl.uniform3fv(compU.uNavy, rgb('#232323'));
	gl.uniform3fv(compU.uInk, rgb('#232323'));
	gl.uniform3fv(compU.uSignal, rgb('#232323'));
	gl.uniform3fv(compU.uGridLine, rgb('#e0e0e0'));
	gl.uniform3fv(compU.uForm, rgb('#d9d9d9'));
	// Busur terukur (koordinat canvas px, origin kiri-atas). Parameter ini
	// di-fit ke mask abu referensi: IoU 84%, luas model 10.5% vs asli 11.7%.
	// Fit ulang ke frame referensi (IoU 87.1%): tepi kiri galat rata 0.6px,
	// tepi kanan 0.9px. Koordinat sudah dalam px viewport (sel mulai x=720,y=61).
	gl.uniform4f(compU.uArcA, -35, 591, 897, 0);
	gl.uniform4f(compU.uArcB, 242, 640, 733, 0);
	// Pita bentuk adalah instrumen komposisi hero 2 kolom di desktop: busurnya
	// diukur pada bingkai 1440x900. Di portrait bingkai itu tidak ada (sel
	// menumpuk 1 kolom), dan memaksakan busur yang sama menghasilkan serpihan
	// abu nyasar. Jadi pita hanya aktif saat bingkai landscape.
	gl.uniform1f(compU.uBandOn, window.innerWidth / window.innerHeight >= 1 ? 1.0 : 0.0);
	if (focus) {
		// Pusat jendela 3D dalam piksel kanvas (y dari bawah, seperti fragCoord).
		const dprNow = canvas.width / Math.max(1, width);
		gl.uniform2f(
			compU.uFocusCenter,
			(focus.x + focus.w / 2) * dprNow,
			canvas.height - (focus.y + focus.h / 2) * dprNow
		);
	} else {
		gl.uniform2f(compU.uFocusCenter, canvas.width / 2, canvas.height / 2);
	}
	gl.uniform1f(compU.uSplit, 0.22);
	gl.uniform1f(compU.uFieldDensity, 0.5);
	gl.uniform1f(compU.uFlat, 1.0);
	gl.uniform1f(compU.uBodyFlat, 1.0);

	start();

	return {
		setMode(next: TopologyMode) {
			mode = next;
		},
		setFocus(next) {
			focus = next;
			updateSize();
		},
		destroy() {
			destroyed = true;
			if (rafId) cancelAnimationFrame(rafId);
			rafId = 0;
			ro.disconnect();
			io.disconnect();
			document.removeEventListener('visibilitychange', onVisibility);
			container.removeEventListener('pointermove', onPointerMove);
			container.removeEventListener('pointerleave', onPointerLeave);
			for (const g of gpuCache.values()) gl.deleteVertexArray(g.vao);
			gpuCache.clear();
			gl.deleteVertexArray(emptyVao);
			const extra = fluid ? [...fluid.vel, ...fluid.dye, fluid.curl] : [];
			for (const t of [sceneTarget, fieldTarget, trailA, trailB, ...extra]) {
				gl.deleteFramebuffer(t.fbo);
				gl.deleteTexture(t.tex);
				if (t.rb) gl.deleteRenderbuffer(t.rb);
			}
			for (const p of [sceneProg, lineProg, trailProg, fieldProg, splatProg, curlProg, vortProg, advProg, compProg]) {
				gl.deleteProgram(p);
			}
		}
	};
}
