<script lang="ts">
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import type { AudienceLens } from '$lib/types';

	export type TopologyMode = 'arch' | 'telemetry' | 'k8s';

	let { lens = 'all' }: { lens?: AudienceLens } = $props();

	let mode = $state<TopologyMode>('arch');
	let userPinnedMode = $state(false);
	let containerEl: HTMLDivElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let renderState = $state<'loading' | 'webgl' | 'fallback'>('loading');

	const modeMeta: Record<
		TopologyMode,
		{ code: string; label: string; spec: string; legend: string }
	> = {
		arch: {
			code: '01',
			label: 'Clean Arch',
			spec: 'delivery -> usecase -> repository',
			legend: 'MIS Dolphin · 3 concentric invariant layers + Go core'
		},
		telemetry: {
			code: '02',
			label: 'Telemetry',
			spec: '5 protocols -> Go ingest -> PG + Influx',
			legend: 'POME · HTTP, WS, CoAP, MQTT, binary FCP (377k+ runs)'
		},
		k8s: {
			code: '03',
			label: 'Distroless K8s',
			spec: 'api 49.7MB · worker 26.4MB · seeder 26.2MB',
			legend: 'Non-root binaries + atomic strategic patch rollout'
		}
	};

	$effect(() => {
		if (userPinnedMode) return;
		if (lens === 'iot') mode = 'telemetry';
		else if (lens === 'devops') mode = 'k8s';
		else mode = 'arch';
	});

	function selectMode(next: TopologyMode) {
		userPinnedMode = true;
		mode = next;
	}

	let setSceneModeFn: ((m: TopologyMode) => void) | null = null;

	$effect(() => {
		setSceneModeFn?.(mode);
	});

	onMount(() => {
		if (!browser || !containerEl || !canvasEl) return;

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			renderState = 'fallback';
			return;
		}

		// Quick WebGL2 probe before pulling Three.js chunk
		const testGl =
			canvasEl.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' }) ||
			canvasEl.getContext('webgl', { alpha: true, antialias: false });
		if (!testGl) {
			renderState = 'fallback';
			return;
		}

		let destroyed = false;
		let rafId = 0;
		let cleanupAll: (() => void) | null = null;

		(async () => {
			try {
				const THREE = await import('three');
				if (destroyed || !containerEl || !canvasEl) return;

				const renderer = new THREE.WebGLRenderer({
					canvas: canvasEl,
					context: testGl as WebGLRenderingContext,
					alpha: true,
					antialias: false,
					powerPreference: 'high-performance'
				});
				renderer.setClearColor(0x000000, 0);

				const frustumSize = 5.4;
				const camera = new THREE.OrthographicCamera(-2.7, 2.7, 2.7, -2.7, 0.1, 40);
				camera.position.set(5.2, 4.3, 5.8);
				camera.lookAt(0, 0, 0);

				const scene = new THREE.Scene();
				const root = new THREE.Group();
				scene.add(root);

				// Pass 1 Material: Lambert + Fresnel grayscale luminance into FBO #1
				const makeLumMat = (emissive = 0.0) =>
					new THREE.ShaderMaterial({
						uniforms: { uEmissive: { value: emissive } },
						vertexShader: /* glsl */ `
							varying vec3 vNormalView;
							varying vec3 vViewPos;
							void main() {
								vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
								vNormalView = normalize(normalMatrix * normal);
								vViewPos = -mvPos.xyz;
								gl_Position = projectionMatrix * mvPos;
							}
						`,
						fragmentShader: /* glsl */ `
							precision highp float;
							varying vec3 vNormalView;
							varying vec3 vViewPos;
							uniform float uEmissive;
							void main() {
								vec3 N = normalize(vNormalView);
								vec3 V = normalize(vViewPos);
								vec3 L1 = normalize(vec3(0.65, 0.90, 0.72));
								vec3 L2 = normalize(vec3(-0.72, -0.25, 0.45));
								float key = max(dot(N, L1), 0.0);
								float fill = max(dot(N, L2), 0.0) * 0.25;
								float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);
								float lum = clamp(0.10 + 0.68 * key + fill + 0.34 * fresnel + uEmissive, 0.04, 0.98);
								gl_FragColor = vec4(lum, lum, lum, 1.0);
							}
						`
					});

				const matSolid = makeLumMat(0.0);
				const matMid = makeLumMat(0.14);
				const matCore = makeLumMat(0.28);
				const matEdge = new THREE.LineBasicMaterial({ color: 0x050505 });

				const disposableGeos: import('three').BufferGeometry[] = [];
				const trackGeo = <T extends import('three').BufferGeometry>(g: T): T => {
					disposableGeos.push(g);
					return g;
				};

				// --- Topology Group 01: Clean Architecture (3 concentric layers + Go core) ---
				const gArch = new THREE.Group();
				const ringSpecs = [
					{ r: 1.85, tube: 0.075, tiltX: 1.05, tiltZ: 0.22, mat: matSolid },
					{ r: 1.32, tube: 0.085, tiltX: -0.78, tiltZ: 0.55, mat: matMid },
					{ r: 0.82, tube: 0.09, tiltX: 0.42, tiltZ: -0.82, mat: matCore }
				];
				const archRings: import('three').Mesh[] = [];
				for (const spec of ringSpecs) {
					const geo = trackGeo(new THREE.TorusGeometry(spec.r, spec.tube, 20, 72));
					const mesh = new THREE.Mesh(geo, spec.mat);
					mesh.rotation.set(spec.tiltX, 0, spec.tiltZ);
					gArch.add(mesh);
					archRings.push(mesh);
				}
				const coreGeo = trackGeo(new THREE.OctahedronGeometry(0.46, 0));
				const coreMesh = new THREE.Mesh(coreGeo, matCore);
				const coreEdges = new THREE.LineSegments(
					trackGeo(new THREE.EdgesGeometry(coreGeo)),
					matEdge
				);
				coreMesh.add(coreEdges);
				gArch.add(coreMesh);

				const nodeGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.22));
				for (let i = 0; i < 6; i++) {
					const ang = (i / 6) * Math.PI * 2;
					const m = new THREE.Mesh(nodeGeo, matMid);
					m.position.set(Math.cos(ang) * 1.85, Math.sin(ang) * 0.45, Math.sin(ang) * 1.85);
					gArch.add(m);
				}
				root.add(gArch);

				// --- Topology Group 02: POME 5-Protocol Telemetry Pipeline ---
				const gTelemetry = new THREE.Group();
				const hubGeo = trackGeo(new THREE.IcosahedronGeometry(0.58, 0));
				const hubMesh = new THREE.Mesh(hubGeo, matCore);
				hubMesh.add(new THREE.LineSegments(trackGeo(new THREE.EdgesGeometry(hubGeo)), matEdge));
				gTelemetry.add(hubMesh);

				// 5 incoming protocol tubes (HTTP, WS, CoAP, MQTT, FCP)
				const protoOffsets = [-1.25, -0.62, 0, 0.62, 1.25];
				for (let i = 0; i < protoOffsets.length; i++) {
					const y = protoOffsets[i] * 0.72;
					const z = (i % 2 === 0 ? 1 : -1) * 0.55;
					const curve = new THREE.CatmullRomCurve3([
						new THREE.Vector3(-2.1, y * 1.15, z),
						new THREE.Vector3(-1.15, y * 0.55, z * 0.45),
						new THREE.Vector3(-0.35, 0, 0)
					]);
					const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 24, 0.055, 10, false));
					gTelemetry.add(new THREE.Mesh(tubeGeo, i % 2 === 0 ? matSolid : matMid));

					const cap = new THREE.Mesh(nodeGeo, matMid);
					cap.position.set(-2.1, y * 1.15, z);
					gTelemetry.add(cap);
				}

				// Dual datastore cylinders (PostgreSQL + InfluxDB)
				const dbGeo = trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.72, 20));
				const dbEdges = trackGeo(new THREE.EdgesGeometry(dbGeo, 25));
				for (const [yOff, mat] of [
					[0.74, matSolid],
					[-0.74, matMid]
				] as const) {
					const db = new THREE.Mesh(dbGeo, mat);
					db.position.set(1.65, yOff, 0);
					db.add(new THREE.LineSegments(dbEdges, matEdge));
					gTelemetry.add(db);

					const outCurve = new THREE.CatmullRomCurve3([
						new THREE.Vector3(0.35, 0, 0),
						new THREE.Vector3(1.0, yOff * 0.6, 0),
						new THREE.Vector3(1.65, yOff, 0)
					]);
					gTelemetry.add(
						new THREE.Mesh(trackGeo(new THREE.TubeGeometry(outCurve, 16, 0.06, 10, false)), matCore)
					);
				}
				root.add(gTelemetry);

				// --- Topology Group 03: Distroless K8s (3 non-root binaries + atomic ring) ---
				const gK8s = new THREE.Group();
				const slabGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.34, 1.45));
				const slabEdgeGeo = trackGeo(new THREE.EdgesGeometry(slabGeo));
				for (const [y, mat] of [
					[0.85, matCore],
					[0.0, matMid],
					[-0.85, matSolid]
				] as const) {
					const slab = new THREE.Mesh(slabGeo, mat);
					slab.position.y = y;
					slab.add(new THREE.LineSegments(slabEdgeGeo, matEdge));
					gK8s.add(slab);
				}
				const rolloutRingGeo = trackGeo(new THREE.TorusGeometry(1.85, 0.06, 16, 72));
				const rolloutRing = new THREE.Mesh(rolloutRingGeo, matSolid);
				rolloutRing.rotation.x = Math.PI / 2;
				gK8s.add(rolloutRing);
				const podGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.18, 0.18));
				for (let i = 0; i < 8; i++) {
					const a = (i / 8) * Math.PI * 2;
					const pod = new THREE.Mesh(podGeo, matCore);
					pod.position.set(Math.cos(a) * 1.85, 0, Math.sin(a) * 1.85);
					gK8s.add(pod);
				}
				root.add(gK8s);

				const applyModeVisibility = (m: TopologyMode) => {
					gArch.visible = m === 'arch';
					gTelemetry.visible = m === 'telemetry';
					gK8s.visible = m === 'k8s';
				};
				applyModeVisibility(mode);
				setSceneModeFn = applyModeVisibility;

				// --- Pass 1 & Pass 2 Framebuffers (Multi-resolution architecture) ---
				const sceneTarget = new THREE.WebGLRenderTarget(512, 512, {
					minFilter: THREE.LinearFilter,
					magFilter: THREE.LinearFilter,
					format: THREE.RGBAFormat,
					depthBuffer: true
				});

				// Pass 2: 128x128 Ping-Pong Cursor Trail FBO (1/4+ resolution for fluid pointer field)
				const makeTrailTarget = () =>
					new THREE.WebGLRenderTarget(128, 128, {
						minFilter: THREE.LinearFilter,
						magFilter: THREE.LinearFilter,
						format: THREE.RGBAFormat,
						type: THREE.UnsignedByteType,
						depthBuffer: false,
						stencilBuffer: false
					});
				let trailRead = makeTrailTarget();
				let trailWrite = makeTrailTarget();

				const orthoQuadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
				const quadGeo = trackGeo(new THREE.PlaneGeometry(2, 2));

				const trailMat = new THREE.ShaderMaterial({
					uniforms: {
						uPrev: { value: trailRead.texture },
						uCursor: { value: new THREE.Vector2(0.5, 0.5) },
						uAspect: { value: 1.0 },
						uDecay: { value: 0.92 },
						uStrength: { value: 0.0 }
					},
					vertexShader: /* glsl */ `
						varying vec2 vUv;
						void main() {
							vUv = uv;
							gl_Position = vec4(position.xy, 0.0, 1.0);
						}
					`,
					fragmentShader: /* glsl */ `
						precision highp float;
						varying vec2 vUv;
						uniform sampler2D uPrev;
						uniform vec2 uCursor;
						uniform float uAspect;
						uniform float uDecay;
						uniform float uStrength;
						void main() {
							float prev = texture2D(uPrev, vUv).r * uDecay;
							vec2 d = vUv - uCursor;
							d.x *= uAspect;
							float splat = exp(-dot(d, d) * 32.0) * uStrength;
							float val = clamp(prev + splat, 0.0, 1.0);
							gl_FragColor = vec4(val, val, val, 1.0);
						}
					`,
					depthTest: false,
					depthWrite: false
				});
				const trailScene = new THREE.Scene();
				trailScene.add(new THREE.Mesh(quadGeo, trailMat));

				// Pass 3: Ordered Bayer 8x8 Dither Post-Process -> Screen
				const ditherMat = new THREE.ShaderMaterial({
					uniforms: {
						tScene: { value: sceneTarget.texture },
						tTrail: { value: trailRead.texture },
						uResolution: { value: new THREE.Vector2(512, 512) },
						uPixelSize: { value: 2.5 },
						uColorNum: { value: 3.0 },
						uPaper: { value: new THREE.Color('#f7f7f5') },
						uNavy: { value: new THREE.Color('#1e3a5f') },
						uInk: { value: new THREE.Color('#0f172a') },
						uSignal: { value: new THREE.Color('#002fa7') },
						uGridLine: { value: new THREE.Color('#dce3ec') }
					},
					vertexShader: /* glsl */ `
						varying vec2 vUv;
						void main() {
							vUv = uv;
							gl_Position = vec4(position.xy, 0.0, 1.0);
						}
					`,
					fragmentShader: /* glsl */ `
						precision highp float;
						varying vec2 vUv;
						uniform sampler2D tScene;
						uniform sampler2D tTrail;
						uniform vec2 uResolution;
						uniform float uPixelSize;
						uniform float uColorNum;
						uniform vec3 uPaper;
						uniform vec3 uNavy;
						uniform vec3 uInk;
						uniform vec3 uSignal;
						uniform vec3 uGridLine;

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

						void main() {
							vec2 fragPx = vUv * uResolution;
							vec2 cellPx = (floor(fragPx / uPixelSize) + 0.5) * uPixelSize;
							vec2 sampleUv = cellPx / uResolution;

							float trail = texture2D(tTrail, sampleUv).r;
							vec2 warpedUv = clamp(sampleUv + vec2(trail * 0.012, -trail * 0.009), 0.0, 1.0);
							vec4 sceneSample = texture2D(tScene, warpedUv);

							vec2 gridCell = floor(fragPx / uPixelSize);
							float threshold = bayer8(gridCell) - 0.5;

							// Subtle blueprint coordinate grid on clean paper background
							if (sceneSample.a < 0.08) {
								float gx = step(mod(fragPx.x, 32.0), 1.0);
								float gy = step(mod(fragPx.y, 32.0), 1.0);
								float gridMask = max(gx, gy) * 0.45;
								vec3 bg = mix(uPaper, uGridLine, gridMask);

								// Faint Bayer trail wake over empty blueprint grid
								if (trail > 0.06) {
									float tQuant = step(0.5, trail * 0.75 + threshold * 0.65);
									bg = mix(bg, uSignal, tQuant * 0.16);
								}
								gl_FragColor = vec4(bg, 1.0);
								return;
							}

							// True 3D object -> 8x8 Bayer Ordered Dither across Ink -> Navy -> Paper
							float lum = clamp(sceneSample.r + trail * 0.12, 0.0, 1.0);
							float steps = max(1.0, uColorNum - 1.0);
							float q = floor(clamp(lum + threshold / steps, 0.0, 1.0) * steps + 0.5) / steps;

							vec3 col = q < 0.5
								? mix(uInk, uNavy, q * 2.0)
								: mix(uNavy, uPaper, (q - 0.5) * 2.0);

							// Subtle cobalt signal accent where interactive trail intersects bright rim
							col = mix(col, uSignal, smoothstep(0.15, 0.85, trail) * smoothstep(0.5, 0.95, lum) * 0.35);

							gl_FragColor = vec4(col, 1.0);
						}
					`,
					depthTest: false,
					depthWrite: false
				});
				const postScene = new THREE.Scene();
				postScene.add(new THREE.Mesh(quadGeo, ditherMat));

				// --- Resize & Responsive Ortho Camera ---
				let width = 420;
				let height = 340;
				const updateSize = () => {
					if (!containerEl) return;
					const rect = containerEl.getBoundingClientRect();
					width = Math.max(240, Math.round(rect.width));
					height = Math.max(220, Math.round(rect.height));
					const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
					renderer.setPixelRatio(dpr);
					renderer.setSize(width, height, false);

					const rw = Math.round(width * dpr);
					const rh = Math.round(height * dpr);
					sceneTarget.setSize(rw, rh);
					ditherMat.uniforms.uResolution.value.set(rw, rh);

					const aspect = width / height;
					camera.left = (-frustumSize * aspect) / 2;
					camera.right = (frustumSize * aspect) / 2;
					camera.top = frustumSize / 2;
					camera.bottom = -frustumSize / 2;
					camera.updateProjectionMatrix();
					trailMat.uniforms.uAspect.value = aspect;
				};
				updateSize();
				const ro = new ResizeObserver(updateSize);
				ro.observe(containerEl);

				// --- Pointer & Pause Lifecycle ---
				let pointerX = 0;
				let pointerY = 0;
				let curTiltX = 0;
				let curTiltY = 0;
				let cursorUvX = 0.5;
				let cursorUvY = 0.5;
				let impulse = 0;

				const onPointerMove = (e: PointerEvent) => {
					if (!containerEl) return;
					const r = containerEl.getBoundingClientRect();
					const nx = (e.clientX - r.left) / Math.max(1, r.width);
					const ny = (e.clientY - r.top) / Math.max(1, r.height);
					cursorUvX = Math.max(0, Math.min(1, nx));
					cursorUvY = Math.max(0, Math.min(1, 1 - ny));
					pointerX = (nx - 0.5) * 2;
					pointerY = (ny - 0.5) * 2;
					impulse = 0.55;
				};
				const onPointerLeave = () => {
					pointerX = 0;
					pointerY = 0;
				};
				containerEl.addEventListener('pointermove', onPointerMove, { passive: true });
				containerEl.addEventListener('pointerleave', onPointerLeave, { passive: true });

				let inView = true;
				const io = new IntersectionObserver(
					(entries) => {
						inView = entries[0]?.isIntersecting ?? true;
						if (inView && !document.hidden && !rafId) startLoop();
					},
					{ threshold: 0.05 }
				);
				io.observe(containerEl);

				const onVisibility = () => {
					if (!document.hidden && inView && !rafId) startLoop();
				};
				document.addEventListener('visibilitychange', onVisibility);

				let lastTime = performance.now();
				let elapsed = 0;

				const renderFrame = (now: number) => {
					rafId = 0;
					if (destroyed || !inView || document.hidden) return;

					const dt = Math.min((now - lastTime) / 1000, 0.05);
					lastTime = now;
					elapsed += dt;

					// Frame-rate independent damping
					const damp = 1 - Math.exp(-7.5 * dt);
					curTiltX += (pointerY * 0.24 - curTiltX) * damp;
					curTiltY += (pointerX * 0.34 - curTiltY) * damp;

					root.rotation.y = elapsed * 0.26 + curTiltY;
					root.rotation.x = curTiltX;

					if (gArch.visible) {
						archRings[0].rotation.z = 0.22 + elapsed * 0.14;
						archRings[1].rotation.y = elapsed * -0.22;
						archRings[2].rotation.x = 0.42 + elapsed * 0.18;
						coreMesh.rotation.y = -elapsed * 0.45;
					} else if (gTelemetry.visible) {
						hubMesh.rotation.y = elapsed * 0.4;
						hubMesh.rotation.z = Math.sin(elapsed * 0.8) * 0.12;
					} else if (gK8s.visible) {
						rolloutRing.rotation.z = elapsed * 0.35;
					}

					// Pass 1: Render True 3D Geometry -> FBO #1
					renderer.setRenderTarget(sceneTarget);
					renderer.clear();
					renderer.render(scene, camera);

					// Pass 2: Ping-Pong Cursor Trail FBO (128x128)
					trailMat.uniforms.uPrev.value = trailRead.texture;
					trailMat.uniforms.uCursor.value.set(cursorUvX, cursorUvY);
					trailMat.uniforms.uDecay.value = Math.pow(0.92, dt * 60);
					trailMat.uniforms.uStrength.value = impulse;
					impulse *= Math.pow(0.7, dt * 60);

					renderer.setRenderTarget(trailWrite);
					renderer.render(trailScene, orthoQuadCam);
					[trailRead, trailWrite] = [trailWrite, trailRead];

					// Pass 3: Bayer 8x8 Dither Composite -> Screen
					ditherMat.uniforms.tTrail.value = trailRead.texture;
					renderer.setRenderTarget(null);
					renderer.render(postScene, orthoQuadCam);

					rafId = requestAnimationFrame(renderFrame);
				};

				const startLoop = () => {
					if (rafId || destroyed) return;
					lastTime = performance.now();
					rafId = requestAnimationFrame(renderFrame);
				};

				renderState = 'webgl';
				startLoop();

				cleanupAll = () => {
					if (rafId) cancelAnimationFrame(rafId);
					ro.disconnect();
					io.disconnect();
					document.removeEventListener('visibilitychange', onVisibility);
					containerEl?.removeEventListener('pointermove', onPointerMove);
					containerEl?.removeEventListener('pointerleave', onPointerLeave);
					setSceneModeFn = null;
					for (const g of disposableGeos) g.dispose();
					matSolid.dispose();
					matMid.dispose();
					matCore.dispose();
					matEdge.dispose();
					trailMat.dispose();
					ditherMat.dispose();
					sceneTarget.dispose();
					trailRead.dispose();
					trailWrite.dispose();
					renderer.dispose();
				};
			} catch {
				renderState = 'fallback';
			}
		})();

		return () => {
			destroyed = true;
			cleanupAll?.();
		};
	});
</script>

<figure class="viewport-card">
	<div class="bar">
		<span class="kicker title-tag">
			<span class="dot" class:live={renderState === 'webgl'}></span>
			{renderState === 'fallback' ? 'SVG Blueprint' : 'WebGL2 · Bayer 8×8'}
		</span>

		<div class="tabs" role="tablist" aria-label="3D architecture topology">
			{#each ['arch', 'telemetry', 'k8s'] as TopologyMode[] as item (item)}
				<button
					type="button"
					role="tab"
					aria-selected={mode === item}
					class="tab mono"
					class:active={mode === item}
					onclick={() => selectMode(item)}
				>
					{modeMeta[item].code} {modeMeta[item].label}
				</button>
			{/each}
		</div>
	</div>

	<div class="stage" bind:this={containerEl}>
		<canvas
			bind:this={canvasEl}
			class:hidden={renderState === 'fallback'}
			aria-label="Interactive 3D blueprint topology rendered with WebGL2 and ordered Bayer dithering"
		></canvas>

		{#if renderState === 'fallback'}
			<svg viewBox="0 0 400 280" class="fallback-svg" role="img" aria-label={modeMeta[mode].legend}>
				<defs>
					<pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
						<path d="M 24 0 L 0 0 0 24" fill="none" stroke="#cbd5e1" stroke-width="0.7" />
					</pattern>
				</defs>
				<rect width="400" height="280" fill="url(#bp-grid)" />
				<circle cx="200" cy="140" r="96" fill="none" stroke="#1e3a5f" stroke-width="2" />
				<circle cx="200" cy="140" r="64" fill="none" stroke="#1e3a5f" stroke-width="1.5" stroke-dasharray="6 4" />
				<rect x="166" y="106" width="68" height="68" rx="8" fill="#e8eef5" stroke="#0f172a" stroke-width="2" />
				<text x="200" y="144" text-anchor="middle" class="mono" fill="#0f172a" font-size="12">GO CORE</text>
			</svg>
		{/if}

		<p class="hud-spec mono">{modeMeta[mode].spec}</p>
	</div>

	<figcaption class="foot mono">
		<span>{modeMeta[mode].legend}</span>
		<span class="hint">{renderState === 'webgl' ? 'move pointer · 3-pass FBO' : 'reduced motion'}</span>
	</figcaption>
</figure>

<style>
	.viewport-card {
		margin: 0;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-subtle);
		overflow: hidden;
	}

	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 10px 14px;
		background: var(--paper-2);
		border-bottom: 1px solid var(--line);
	}

	.title-tag {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		color: var(--ink-2);
		font-size: 0.75rem;
	}

	.dot {
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background: var(--ink-3);
	}

	.dot.live {
		background: var(--ok-ink);
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.tab {
		padding: 4px 8px;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--ink-3);
		font-size: 0.75rem;
		cursor: pointer;
		transition:
			color 120ms ease,
			background-color 120ms ease,
			border-color 120ms ease;
	}

	.tab:hover {
		color: var(--ink);
		background: var(--surface);
	}

	.tab.active {
		background: var(--surface);
		color: var(--accent);
		border-color: var(--line-ui);
		font-weight: 600;
	}

	.stage {
		position: relative;
		width: 100%;
		height: clamp(270px, 34vw, 350px);
		background: var(--paper);
		overflow: hidden;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		cursor: crosshair;
	}

	.hidden {
		display: none;
	}

	.fallback-svg {
		display: block;
		width: 100%;
		height: 100%;
	}

	.hud-spec {
		position: absolute;
		left: 12px;
		bottom: 10px;
		padding: 3px 8px;
		background: color-mix(in srgb, var(--surface) 92%, transparent);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		font-size: 0.75rem;
		color: var(--ink-2);
		pointer-events: none;
	}

	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 9px 14px;
		border-top: 1px solid var(--line);
		font-size: 0.75rem;
		color: var(--ink-3);
	}

	.hint {
		color: var(--accent);
	}
</style>
