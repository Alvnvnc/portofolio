<script lang="ts">
	import type { DiagramKind } from '$lib/types';

	type Node = {
		x: number;
		y: number;
		w: number;
		h: number;
		label: string;
		sub?: string;
		fill?: string;
		shape?: 'box' | 'db' | 'pill';
		dashed?: boolean;
	};

	type Edge = { d: string; dashed?: boolean };
	type Diagram = { nodes: Node[]; edges: Edge[]; aria: string };

	const surface = 'var(--surface)';
	const soft = 'var(--accent-soft)';
	const alt = 'var(--paper-2)';
	const ink = 'var(--ink)';
	const accent = 'var(--accent)';

	const diagrams: Record<DiagramKind, Diagram> = {
		dolphin: {
			aria: 'MIS Dolphin architecture: Next.js portals for admin, coach, and guardians into Go 3-layer Clean Architecture API, worker, and seeder binaries backed by PostgreSQL, Redis, MinIO, and WhatsApp gateway.',
			edges: [
				{ d: 'M128 84 H158' },
				{ d: 'M128 148 H158' },
				{ d: 'M128 212 H158' },
				{ d: 'M252 148 H282' },
				{ d: 'M406 130 H436 V66 H468' },
				{ d: 'M406 144 H468' },
				{ d: 'M406 158 H436 V222 H468' },
				{ d: 'M344 298 V186', dashed: true }
			],
			nodes: [
				{ x: 18, y: 66, w: 110, h: 36, label: 'admin / staff', shape: 'pill' },
				{ x: 18, y: 130, w: 110, h: 36, label: 'coach qr+gps', shape: 'pill' },
				{ x: 18, y: 194, w: 110, h: 36, label: 'guardian wa', shape: 'pill', fill: soft },
				{ x: 158, y: 118, w: 94, h: 60, label: 'traefik', sub: 'tls + csp', fill: alt },
				{ x: 282, y: 108, w: 124, h: 80, label: 'go api', sub: 'clean arch + rbac', fill: soft },
				{ x: 468, y: 38, w: 54, h: 56, label: 'pg 16', shape: 'db' },
				{ x: 468, y: 116, w: 54, h: 56, label: 'redis', shape: 'db', fill: alt },
				{ x: 468, y: 194, w: 132, h: 52, label: 'minio + wa', sub: 'pdf · otp · qr' },
				{ x: 544, y: 38, w: 78, h: 56, label: 'worker', sub: '26.4 mb', fill: alt },
				{ x: 158, y: 298, w: 464, h: 46, label: 'distroless nonroot (<50mb) · 896+ rbac matrix · 2,192 vitest', dashed: true }
			]
		},
		pome: {
			aria: 'POME and Portal IoT architecture: HTTP, WebSocket, CoAP, MQTT, and binary FCP into Go microservices behind Traefik and Kong, with PostgreSQL, InfluxDB, Redis, and Python ML over Kubernetes.',
			edges: [
				{ d: 'M112 132 H144' },
				{ d: 'M264 132 H296' },
				{ d: 'M408 118 H442 V76 H472' },
				{ d: 'M408 144 H442 V202 H472' },
				{ d: 'M408 132 H560' },
				{ d: 'M352 298 V254', dashed: true }
			],
			nodes: [
				{ x: 18, y: 56, w: 94, h: 22, label: 'http', shape: 'pill' },
				{ x: 18, y: 86, w: 94, h: 22, label: 'websocket', shape: 'pill' },
				{ x: 18, y: 116, w: 94, h: 22, label: 'coap', shape: 'pill' },
				{ x: 18, y: 146, w: 94, h: 22, label: 'mqtt', shape: 'pill', fill: soft },
				{ x: 18, y: 176, w: 94, h: 22, label: 'fcp (tcp)', shape: 'pill' },
				{ x: 144, y: 98, w: 120, h: 68, label: 'portal sso', sub: '4 go services', fill: alt },
				{ x: 296, y: 94, w: 112, h: 76, label: 'pome api', sub: '377k+ runs', fill: soft },
				{ x: 472, y: 48, w: 54, h: 56, label: 'pg', shape: 'db' },
				{ x: 472, y: 174, w: 54, h: 56, label: 'influx', shape: 'db', fill: soft },
				{ x: 560, y: 104, w: 62, h: 56, label: 'ml', sub: 'grpc', fill: alt },
				{ x: 144, y: 298, w: 478, h: 46, label: 'gitlab 4-stage ci · sonarqube · gosec · trivy · k8s kustomize', dashed: true }
			]
		},
		portal: {
			aria: 'Portal IoT architecture: LecSens and POME unified behind Traefik and four Go microservices for user, access, service registry, and SSO.',
			edges: [
				{ d: 'M120 128 H144' },
				{ d: 'M248 128 H274' },
				{ d: 'M376 128 H392 V50 H406' },
				{ d: 'M376 128 H392 V112 H406' },
				{ d: 'M376 128 H392 V174 H406' },
				{ d: 'M376 128 H392 V236 H406' },
				{ d: 'M526 50 H552' },
				{ d: 'M526 112 H552' },
				{ d: 'M526 174 H552' },
				{ d: 'M526 236 H552' }
			],
			nodes: [
				{ x: 18, y: 84, w: 102, h: 28, label: 'pome', shape: 'pill', fill: soft },
				{ x: 18, y: 132, w: 102, h: 28, label: 'lecsens', shape: 'pill' },
				{ x: 144, y: 100, w: 104, h: 56, label: 'traefik', sub: 'tls', fill: alt },
				{ x: 274, y: 100, w: 102, h: 56, label: 'gateway', sub: 'jwt + rbac', fill: soft },
				{ x: 406, y: 26, w: 120, h: 48, label: 'user' },
				{ x: 406, y: 88, w: 120, h: 48, label: 'access', fill: alt },
				{ x: 406, y: 150, w: 120, h: 48, label: 'registry', fill: soft },
				{ x: 406, y: 212, w: 120, h: 48, label: 'sso' },
				{ x: 552, y: 30, w: 44, h: 44, label: 'pg', shape: 'db' },
				{ x: 552, y: 92, w: 44, h: 44, label: 'pg', shape: 'db' },
				{ x: 552, y: 154, w: 44, h: 44, label: 'pg', shape: 'db' },
				{ x: 552, y: 216, w: 44, h: 44, label: 'pg', shape: 'db' },
				{ x: 144, y: 300, w: 452, h: 46, label: 'database per service · multi-tenant isolation · audit logs', dashed: true }
			]
		},
		narvex: {
			aria: 'Narvex architecture: Next.js SSR public site and schema-driven admin panel connected to Go REST API and PostgreSQL behind Traefik TLS.',
			edges: [
				{ d: 'M158 94 H210 V132 H242' },
				{ d: 'M158 190 H210 V152 H242' },
				{ d: 'M348 142 H382' },
				{ d: 'M512 142 H548' },
				{ d: 'M330 296 V180', dashed: true }
			],
			nodes: [
				{ x: 22, y: 64, w: 136, h: 60, label: 'narvex.id', sub: 'next.js ssr · id/en', fill: soft },
				{ x: 22, y: 160, w: 136, h: 60, label: 'admin.narvex', sub: 'schema forms', fill: alt },
				{ x: 242, y: 112, w: 106, h: 60, label: 'traefik', sub: 'auto https', fill: alt },
				{ x: 382, y: 104, w: 130, h: 76, label: 'go api', sub: 'jwt rotation + rbac', fill: soft },
				{ x: 548, y: 110, w: 58, h: 64, label: 'postgres', shape: 'db' },
				{ x: 160, y: 296, w: 446, h: 46, label: 'isolated docker compose network · activity audit log · seo', dashed: true }
			]
		},
		nodara: {
			aria: 'Nodara architecture: Raspberry Pi systemd agent reading DS18B20 and ADS1115 over Mosquitto MQTT into Go flow-service and LLM advisor with deterministic local-rule fallback.',
			edges: [
				{ d: 'M158 142 H194' },
				{ d: 'M304 142 H338' },
				{ d: 'M468 130 H502 V86 H522' },
				{ d: 'M468 154 H502 V202 H522' },
				{ d: 'M330 298 V182', dashed: true }
			],
			nodes: [
				{ x: 20, y: 104, w: 138, h: 76, label: 'gapura-agent', sub: 'rpi · ds18b20/ads', fill: alt },
				{ x: 194, y: 112, w: 110, h: 60, label: 'mosquitto', sub: 'mqtt broker', fill: soft },
				{ x: 338, y: 104, w: 130, h: 76, label: 'flow-service', sub: 'slot confirm', fill: soft },
				{ x: 522, y: 54, w: 98, h: 60, label: 'actuators', sub: 'fail-safe halt' },
				{ x: 522, y: 170, w: 98, h: 60, label: 'ai advisor', sub: 'rule fallback', fill: alt },
				{ x: 144, y: 298, w: 476, h: 46, label: 'kubernetes kustomize · prometheus · grafana · idempotent manifest', dashed: true }
			]
		},
		avtp: {
			aria: 'AVTP Tunnel architecture: NATed Raspberry Pi SSH or TCP port piped through Go client over HMAC-authenticated WebSocket via Cloudflare Tunnel to central server.',
			edges: [
				{ d: 'M122 142 H158' },
				{ d: 'M278 142 H314' },
				{ d: 'M434 142 H470' },
				{ d: 'M310 296 V182', dashed: true }
			],
			nodes: [
				{ x: 20, y: 112, w: 102, h: 60, label: 'edge nat', sub: 'no public ip', fill: alt },
				{ x: 158, y: 104, w: 120, h: 76, label: 'avtp client', sub: 'raw tcp -> ws', fill: soft },
				{ x: 314, y: 112, w: 120, h: 60, label: 'cf edge', sub: 'cloudflared', fill: alt },
				{ x: 470, y: 104, w: 146, h: 76, label: 'avtp server', sub: 'hmac · ssh ready', fill: soft },
				{ x: 130, y: 296, w: 486, h: 46, label: '684 mib/s loopback (go test -race) · 30 parallel streams', dashed: true }
			]
		},
		ghostops: {
			aria: 'GhostOps architecture: Incident detection through Redis Streams across Go and FastAPI agents, Qdrant playbook memory, human approval gate, and 8-scenario Replay Lab.',
			edges: [
				{ d: 'M138 142 H172' },
				{ d: 'M298 142 H334' },
				{ d: 'M470 128 H504 V86 H522' },
				{ d: 'M470 156 H504 V200 H522' },
				{ d: 'M320 298 V182', dashed: true }
			],
			nodes: [
				{ x: 20, y: 110, w: 118, h: 64, label: 'signals', sub: 'sse + logs', fill: alt },
				{ x: 172, y: 106, w: 126, h: 72, label: 'redis stream', sub: 'idempotent ack', fill: soft },
				{ x: 334, y: 104, w: 136, h: 76, label: 'sre agents', sub: 'go + fastapi', fill: soft },
				{ x: 522, y: 56, w: 98, h: 58, label: 'qdrant', sub: 'playbooks', shape: 'db' },
				{ x: 522, y: 170, w: 98, h: 58, label: 'human gate', sub: 'risk block', fill: alt },
				{ x: 130, y: 298, w: 490, h: 46, label: 'replay lab · 8 reproducible scenarios · correlation id tracing', dashed: true }
			]
		}
	};

	let { kind = 'pome' }: { kind?: DiagramKind } = $props();
	const diagram = $derived(diagrams[kind] ?? diagrams.pome);
</script>

<svg viewBox="0 0 640 364" class="diagram" role="img" aria-label={diagram.aria}>
	<defs>
		<marker
			id="arw-{kind}"
			viewBox="0 0 8 8"
			refX="6.5"
			refY="4"
			markerWidth="5"
			markerHeight="5"
			orient="auto-start-reverse"
		>
			<path d="M0 0 L8 4 L0 8 z" fill={accent} />
		</marker>
	</defs>

	{#each diagram.edges as edge, i (i)}
		<path
			class="edge"
			class:dashed={edge.dashed}
			d={edge.d}
			marker-end="url(#arw-{kind})"
		/>
	{/each}

	{#each diagram.nodes as node, i (i)}
		{#if node.shape === 'db'}
			<g>
				<rect
					x={node.x}
					y={node.y}
					width={node.w}
					height={node.h}
					rx={node.w / 2.6}
					fill={node.fill ?? surface}
					stroke={ink}
					stroke-width="1.8"
				/>
				<path
					d="M{node.x + 3} {node.y + node.h * 0.3} h{node.w - 6}"
					stroke={ink}
					stroke-width="1.6"
					stroke-linecap="round"
				/>
				<path
					d="M{node.x + 3} {node.y + node.h * 0.62} h{node.w - 6}"
					stroke={ink}
					stroke-width="1.6"
					stroke-linecap="round"
				/>
				<text class="sub" x={node.x + node.w / 2} y={node.y + node.h + 15} text-anchor="middle">
					{node.label}
				</text>
			</g>
		{:else if node.shape === 'pill'}
			<g>
				<rect
					x={node.x}
					y={node.y}
					width={node.w}
					height={node.h}
					rx={node.h / 2}
					fill={node.fill ?? surface}
					stroke={ink}
					stroke-width="1.8"
				/>
				<text class="lbl" x={node.x + node.w / 2} y={node.y + node.h / 2 + 4} text-anchor="middle">
					{node.label}
				</text>
			</g>
		{:else}
			<g>
				<rect
					x={node.x}
					y={node.y}
					width={node.w}
					height={node.h}
					rx="7"
					fill={node.fill ?? surface}
					stroke={node.dashed ? accent : ink}
					stroke-width={node.dashed ? '1.4' : '1.8'}
					stroke-dasharray={node.dashed ? '6 5' : undefined}
				/>
				<text
					class={node.dashed ? 'sub' : 'lbl'}
					x={node.x + node.w / 2}
					y={node.y + (node.sub ? node.h / 2 - 4 : node.h / 2 + 4)}
					text-anchor="middle"
				>
					{node.label}
				</text>
				{#if node.sub}
					<text class="sub" x={node.x + node.w / 2} y={node.y + node.h / 2 + 14} text-anchor="middle">
						{node.sub}
					</text>
				{/if}
			</g>
		{/if}
	{/each}
</svg>

<style>
	.diagram {
		display: block;
		width: 100%;
		height: auto;
	}

	.edge {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.8;
	}

	.edge.dashed {
		stroke-dasharray: 5 4;
		stroke: var(--line-ui);
	}

	.lbl {
		font-family: var(--font-sans);
		font-weight: 650;
		font-size: 13px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		fill: var(--ink);
	}

	.sub {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--ink-2);
	}
</style>
