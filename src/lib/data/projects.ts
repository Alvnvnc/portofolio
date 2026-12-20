import type { Project } from '$lib/types';

export const projects: Project[] = [
	{
		slug: 'mis-dolphin',
		code: 'SYS-01',
		title: 'MIS Dolphin',
		subtitle: 'Swimming club management information system across 7 operational roles',
		classification: 'Production MIS / Billing / RBAC',
		tier: 'flagship',
		status: 'live',
		statusLabel: 'Live in production',
		domains: ['product', 'devops'],
		period: 'Aug 2026 – Present',
		organization: 'PT Tuca Teknologi Indonesia (Client: Dolphin Swimming Club Sidoarjo)',
		role: 'Full-Stack & Release Engineer (Project-Based)',
		ownershipNote:
			'Owned the Go backend architecture, PostgreSQL schema/migrations, RBAC model, Next.js operational portals, 5-phase security audit, and distroless VPS release pipeline.',
		summary:
			'Coaches and staff at Dolphin Swimming Club Sidoarjo used to track pool seat quotas, attendance, tuition billing, and report cards across spreadsheets and chat groups. I built the Go backend and Next.js interfaces serving seven roles, packaged as three distroless non-root containers under 50 MB each.',
		metrics: [
			{ value: '7 roles', label: 'Superadmin, 4 admin scopes, coach, guardian portal' },
			{ value: '896+ cells', label: 'RBAC permission matrix verified across endpoints' },
			{ value: '2,192', label: 'Frontend Vitest unit tests + real-Postgres UAT' },
			{ value: '<50 MB', label: 'Distroless Go binaries (api 49.7, worker 26.4, seeder 26.2 MB)' }
		],
		problem:
			'Manual scheduling across multiple pools caused seat overbooking, coaching leave/weather reschedules took hours over WhatsApp, and payment reconciliation had no ledger audit trail for parents or finance staff.',
		architecture:
			'Three-layer Go 1.26 Clean Architecture (delivery -> usecase -> repository/contract) with manual dependency injection, cross-repository TxManager transactions, PostgreSQL 16 (bigint _idr currency, UTC timestamptz, explicit soft-delete scopes), Redis, MinIO object storage, and a WhatsApp gateway for notifications and passwordless OTP. Frontend built in Next.js App Router, TypeScript, React Query, and Tailwind CSS within a <310 kB mobile bundle budget.',
		decisions: [
			{
				choice: 'Dynamic <resource>.<action> capability checks + TxManager',
				alternative: 'Role-name string checks & implicit GORM callbacks',
				rationale:
					'Allows finance, academic, web, and operational admins to have overlapping capabilities while keeping invoice, payment, and voucher writes strictly atomic.'
			},
			{
				choice: 'Three separate distroless/static:nonroot Go binaries',
				alternative: 'Single Alpine container running API + migrations + cron with shell',
				rationale:
					'Removes shell attack surface in production and isolates one-off idempotent permission seeding from long-running API and async worker processes.'
			},
			{
				choice: 'Real-PostgreSQL integration DB (dolphin_test) + live UAT',
				alternative: 'Mocked repository unit tests alone',
				rationale:
					'Mock tests missed missing soft-delete columns on VoucherRedemption; real-DB testing caught schema drift and partial unique index bugs before user impact.'
			}
		],
		whatBroke: ['dolphin-payment-authz', 'dolphin-voucher-drift', 'dolphin-empty-email'],
		verification: [
			'make verify (gofmt, go vet, golangci-lint, unit tests) + real PostgreSQL integration suite',
			'Route invariant tests: TestEveryRouteIsGuarded & TestEveryMutatingRouteIsTrailed',
			'15/15 HTTP security rails (CSP, HSTS, X-Frame-Options: DENY, HttpOnly/Secure cookies, 5 req/min login rate limit, anti-enumeration)',
			'18/18 automated E2E smoke tests + axe accessibility checks'
		],
		limitations: [
			'Runs on a single Linux VPS with Docker Compose + Traefik; horizontal multi-node scaling would move session/rate-limit state and MinIO to managed equivalents.',
			'WhatsApp OTP delivery depends on an external gateway, requiring clear fallback error handling when upstream throttling occurs.'
		],
		techStack: [
			'Go 1.26',
			'Gin',
			'GORM',
			'PostgreSQL 16',
			'Next.js',
			'TypeScript',
			'React Query',
			'Redis',
			'MinIO',
			'Docker Distroless',
			'Traefik',
			'Vitest'
		],
		diagramKind: 'dolphin',
		screenshots: [
			{
				src: '/images/projects/dolphin-cover.webp',
				alt: 'MIS Dolphin public registration and live class seat availability screen',
				caption:
					'Production public landing and 4-step self-registration flow on dolphinswimclub.id (zero personal user data shown).',
				width: 1440,
				height: 810
			}
		],
		links: {
			live: 'https://dolphinswimclub.id'
		},
		sourceNote: 'Private client repository; architecture walkthrough and sanitized audit notes available on request.'
	},
	{
		slug: 'pome-portal-iot',
		code: 'SYS-02',
		title: 'POME & Portal IoT Platform',
		subtitle: 'Multi-tenant SSO gateway, industrial sensor telemetry, protocol benchmark & CI/CD',
		classification: 'Industrial IoT / Microservices / Thesis (A)',
		tier: 'flagship',
		status: 'research-archived',
		statusLabel: 'Lab deployment (archived Aug 2026)',
		domains: ['iot', 'devops', 'product'],
		period: '2025 – Aug 2026',
		organization: 'MCI Laboratory, Dept. of Informatics ITS',
		role: 'Backend, IoT & DevOps Engineer (Thesis + Lab Systems)',
		ownershipNote:
			'Designed the 4-service SSO/RBAC portal, POME ingestion/scheduling backend, 5-protocol benchmark runner, GitLab 4-stage CI/CD pipeline, Kubernetes Kustomize overlays, and lab Linux/Windows LAN infrastructure. ML prediction models were developed by the lab ML team and integrated via API.',
		summary:
			'Researchers at MCI Laboratory ITS needed one login gateway and tenant-isolated data pipeline across industrial IoT applications. I built four Go microservices for SSO, RBAC, service registry, and routing, operated 377,236+ scheduled sensor collections at 10-second intervals, and benchmarked five network protocols across 219 runs on a Raspberry Pi 4.',
		metrics: [
			{ value: '377,236+', label: 'Scheduled sensor executions on Pond 1 (10s interval)' },
			{ value: '219 runs', label: '5-protocol benchmark (HTTP, WS, CoAP, MQTT, binary FCP)' },
			{ value: '4 services', label: 'Go SSO, Access/RBAC, Service Registry & API Gateway' },
			{ value: 'Grade A', label: 'Official Informatics ITS Final Project (DevOps + Container)' }
		],
		problem:
			'Separate lab IoT apps duplicated user management and lacked tenant isolation, while high-frequency sensor streams from palm-oil mill effluent (POME) ponds needed reliable scheduling, threshold alerts, ML prediction queuing, and safe multi-environment Kubernetes rollouts.',
		architecture:
			'Portal IoT splits auth/SSO, tenant RBAC, service registry, and API gateway across four Go services backed by isolated PostgreSQL databases and Redis rate limiting/sessions. POME models aerobic, anaerobic, and facultative ponds in PostgreSQL while streaming high-frequency telemetry into InfluxDB and triggering Python ML predictions. Deployed via 4-stage GitLab CI/CD (quality -> security -> build -> deploy) into Kustomize dev/prod Kubernetes overlays and Linux VPS / AWS EC2 with Prometheus and Grafana.',
		decisions: [
			{
				choice: 'Dual storage: PostgreSQL (relational facts) + InfluxDB (time-series)',
				alternative: 'Storing all 10-second sensor streams inside PostgreSQL tables',
				rationale:
					'Keeps tenant metadata, pond capacity, and audit state strongly consistent in PostgreSQL while letting InfluxDB handle continuous ingestion and downsampling.'
			},
			{
				choice: 'Database-per-service across the 4 Portal IoT microservices',
				alternative: 'Shared monolithic schema accessed by multiple services',
				rationale:
					'Prevents schema coupling between SSO, service discovery, and organization RBAC so new IoT applications can register cleanly.'
			},
			{
				choice: 'Single atomic kubectl patch --type strategic with DORA annotations',
				alternative: 'Chained kubectl set image followed by kubectl annotate',
				rationale:
					'Eliminates duplicate ReplicaSet revisions per deploy so kubectl rollout undo always returns to the last healthy release.'
			}
		],
		whatBroke: ['pome-k8s-rollback'],
		verification: [
			'4-stage GitLab CI/CD: go test -race, Cobertura coverage, SonarQube quality gate, gosec, and Trivy image scan',
			'Automated CI secret-strength validation rejecting placeholder/weak credentials and auto-seeding JWT RS256 keypairs',
			'219 live protocol benchmark runs against Raspberry Pi 4 Model B Rev 1.4 gateway'
		],
		evidence: [
			{
				claim: 'Multi-tenant access across two IoT products',
				detail:
					'The preserved Administration Hub shows 9 registered users, 4 tenants, 2 active services, and POME + LecSens marked healthy.',
				source: 'Portal IoT Administration Hub · archived lab capture',
				caveat: 'Point-in-time evidence from the archived Aug 2026 deployment; the public tunnel is offline.',
				captureId: 'portal-hub'
			},
			{
				claim: '22/22 sensors active with 93% collection success',
				detail:
					'The same operations snapshot records 1/1 nodes online, 1 active pond, and 1/1 schedules running.',
				source: 'POME Operations snapshot · Data monitoring',
				caveat: 'A capture-time operational sample, not a current uptime or long-term reliability guarantee.',
				captureId: 'operations-snapshot'
			},
			{
				claim: '219 completed runs across five protocol targets',
				detail:
					'HTTP, WebSocket, CoAP, FCP, and MQTT were exercised on a Raspberry Pi 4 Model B Rev 1.4.',
				source: 'Protocol Metrics Runner · completed counter and hardware selector',
				caveat:
					'The capture also shows a user-cancelled FCP batch; 219 completed is not a claim of five clean passes.',
				captureId: 'protocol-metrics'
			},
			{
				claim: 'Delivery guards and rollback behavior have named records',
				detail:
					'The CI description covers test/race, coverage, SonarQube, gosec, and Trivy; the rollout finding cites Pipeline 3304 and .gitlab-ci.yml.',
				source: 'GitLab Pipeline 3304 · .gitlab-ci.yml · thesis repository',
				caveat: 'Private university repository; no public pipeline log is linked from this page.'
			}
		],
		limitations: [
			'Public lab tunnels (portal-iot.iimlab.id / pome.iimlab.id) went offline after the Aug 2026 research cycle wrapped up.',
			'The preserved Protocol Metrics capture includes a user-cancelled FCP batch; the 219 completed-run counter is not a clean pass for every protocol.',
			'Protocol Metrics Runner UI still had a minor zero-timestamp formatting display bug on unrun/cancelled protocol cards.'
		],
		techStack: [
			'Go',
			'PostgreSQL',
			'InfluxDB',
			'Redis',
			'Kubernetes (Kustomize)',
			'GitLab CI/CD',
			'SonarQube',
			'gosec',
			'Trivy',
			'MQTT',
			'CoAP',
			'WebSocket',
			'Prometheus',
			'Grafana',
			'AWS EC2'
		],
		diagramKind: 'pome',
		screenshots: [
			{
				id: 'portal-hub',
				src: '/images/projects/portal-iot-hub.webp',
				alt: 'Portal IoT administration hub showing 9 users, 4 tenants, 2 active services, and healthy POME and LecSens platforms',
				caption:
					'Archived Administration Hub: 9 users, 4 tenants, 2 active services; POME and LecSens shown healthy. Point-in-time lab capture, not live status.',
				width: 1440,
				height: 848
			},
			{
				id: 'operations-snapshot',
				src: '/images/projects/pome-dashboard.webp',
				alt: 'POME operations snapshot showing 1/1 nodes online, 22/22 sensors active, 1 active pond, 1/1 schedules running, and 93% collection success',
				caption:
					'Archived operations snapshot: 1/1 nodes online, 22/22 sensors active, 1 active pond, 1/1 schedules running, and 93% collection success.',
				width: 1440,
				height: 811
			},
			{
				id: 'protocol-metrics',
				src: '/images/projects/pome-protocol-metrics.webp',
				alt: 'Protocol Metrics Runner showing 219 completed runs, five protocol targets, Raspberry Pi 4 hardware, and a user-cancelled FCP batch',
				caption:
					'Protocol Metrics Runner: 219 completed runs on Raspberry Pi 4 Model B Rev 1.4. The preserved FCP user-cancelled batch remains visible; completed does not mean all batches passed.',
				width: 1440,
				height: 821
			}
		],
		links: {
			liveNote: 'Lab research cycle concluded Aug 2026 (iimlab.id tunnels offline); full screenshots and architecture preserved above.'
		},
		sourceNote: 'University research repository; thesis defense completed Aug 2026 (Grade A).'
	},
	{
		slug: 'narvex',
		code: 'SYS-03',
		title: 'Narvex Bilingual CMS & Web',
		subtitle: 'Custom Go API, schema-driven admin panel, and ID/EN Next.js SSR platform',
		classification: 'Commercial Web / Custom CMS',
		tier: 'flagship',
		status: 'live',
		statusLabel: 'Live in production',
		domains: ['product'],
		period: 'Sep 2025 – Jul 2026 (ongoing via TUCA)',
		organization: 'CV. Nara Exhibition Indonesia (Freelance -> PT TUCA)',
		role: 'Full-Stack Developer',
		ownershipNote:
			'Built the Go REST API, PostgreSQL data model, JWT refresh-token rotation + RBAC, schema-driven Next.js admin panel, bilingual SSR setup, and Docker/Traefik VPS deployment; collaborated with team members on content/design iteration.',
		summary:
			'CV. Nara Exhibition Indonesia wanted to move off a rigid, slow CMS for its bilingual exhibition and event contractor site. I built the Go REST API, schema-driven Next.js admin panel, and bilingual SSR public platform deployed on a Linux VPS with Docker Compose and Traefik.',
		metrics: [
			{ value: 'ID / EN', label: 'Side-by-side bilingual authoring with draft/publish workflow' },
			{ value: 'JWT + RBAC', label: 'Refresh-token rotation, admin/editor roles & activity log' },
			{ value: 'Live TLS', label: 'Isolated Docker Compose stack behind Traefik HTTPS' }
		],
		problem:
			'Off-the-shelf CMS tooling made updating bilingual Indonesian/English project galleries, exhibition services, journals, and team/client records slow and brittle for non-technical editors.',
		architecture:
			'Separate public SSR Next.js App Router site (next-intl for / and /en routes, automated SEO metadata and sitemaps) and internal admin panel (admin.narvex.id) talking to a Go (Gin, GORM) + PostgreSQL REST API inside an isolated Docker network routed by Traefik.',
		decisions: [
			{
				choice: 'Schema-driven bilingual admin forms with draft state',
				alternative: 'Duplicated separate CMS pages per language',
				rationale:
					'Lets editors write Indonesian and English fields side-by-side and preview drafts without publishing half-translated pages.'
			},
			{
				choice: 'Refresh-token rotation + mutation activity logs',
				alternative: 'Long-lived static bearer tokens',
				rationale:
					'Limits exposure if an admin session is compromised and gives the business owner visibility into content changes.'
			}
		],
		verification: [
			'Live production deployment verified at narvex.id and admin.narvex.id',
			'End-to-end API response shape standardization enforced across admin and public consumers'
		],
		limitations: [
			'Single-VPS deployment; media assets live on local/volume storage rather than a dedicated CDN bucket.'
		],
		techStack: [
			'Go',
			'Gin',
			'GORM',
			'PostgreSQL',
			'Next.js App Router',
			'TypeScript',
			'next-intl',
			'Tailwind CSS',
			'Docker Compose',
			'Traefik'
		],
		diagramKind: 'narvex',
		screenshots: [
			{
				src: '/images/projects/narvex-home.webp',
				alt: 'Narvex bilingual exhibition contractor homepage',
				caption: 'Production bilingual public site on narvex.id rendered from the custom Go + Next.js CMS.',
				width: 1440,
				height: 900
			}
		],
		links: {
			live: 'https://narvex.id'
		},
		sourceNote: 'Private commercial client codebase.'
	},
	{
		slug: 'nodara-gapura',
		code: 'SYS-04',
		title: 'Nodara (Gapura) Multi-IoT',
		subtitle: 'Wastewater treatment slot scheduler, Raspberry Pi edge agent & LLM advisor',
		classification: 'IoT Automation / Kubernetes',
		tier: 'secondary',
		status: 'live',
		statusLabel: 'Live in production',
		domains: ['iot', 'devops'],
		period: '2026',
		organization: 'Personal / Multi-IoT Platform',
		role: 'System Architect & Full-Stack / Edge Developer',
		ownershipNote: 'End-to-end design and implementation across Go microservices, Python Raspberry Pi agent, Kustomize manifests, and CI/CD.',
		summary:
			'Wastewater treatment automation platform combining Go microservices, a slot-based actuation scheduler (flow-service), a Python Raspberry Pi edge agent (gapura-agent), and an LLM advisory module with deterministic local-rule fallback.',
		metrics: [
			{ value: 'Idempotent', label: 'Single-manifest Raspberry Pi child node registration' },
			{ value: 'Fail-safe', label: 'Slot scheduler halts downstream steps on actuation failure' },
			{ value: 'Fallback', label: 'Deterministic local rule engine when LLM advisor is unreachable' }
		],
		problem:
			'Industrial treatment control cannot rely on best-effort webhooks or an always-online LLM: physical valve/pump steps must wait for actuation confirmation, and field Raspberry Pi units need safe restarts.',
		architecture:
			'Four Go microservices + flow-service orchestrated in Kubernetes (Kustomize), Mosquitto MQTT broker, Prometheus/Grafana monitoring, and systemd-managed Python gapura-agent reading DS18B20 temperature, ADS1115 ADC, HTTP, and file sensors.',
		decisions: [
			{
				choice: 'Slot confirmation state machine + deterministic rule fallback',
				alternative: 'Fire-and-forget schedule timers and hard dependency on LLM API',
				rationale:
					'Prevents unsafe treatment sequences if a physical actuator fails or external inference stalls.'
			}
		],
		verification: [
			'CI runtime secret validation + gosec/SonarQube gates + live deployment at nodara.pavernor.tech'
		],
		limitations: [
			'Formerly prototyped under gapura.pvrnr.tech before consolidating onto nodara.pavernor.tech.'
		],
		techStack: [
			'Go',
			'Python',
			'Raspberry Pi',
			'MQTT',
			'Kubernetes (Kustomize)',
			'Next.js',
			'Prometheus',
			'Grafana'
		],
		diagramKind: 'nodara',
		links: {
			live: 'https://nodara.pavernor.tech'
		},
		sourceNote: 'Private platform repository.'
	},
	{
		slug: 'avtp-tunnel',
		code: 'SYS-05',
		title: 'AVTP Tunnel',
		subtitle: 'Standalone Go raw-TCP over WebSocket tunnel across Cloudflare Edge',
		classification: 'Systems / Networking',
		tier: 'secondary',
		status: 'prototype',
		statusLabel: 'Verified prototype',
		domains: ['devops', 'iot'],
		period: '2026',
		organization: 'MCI / Field Edge Infrastructure Tooling',
		role: 'Sole Author',
		ownershipNote: '100% solo design, Go implementation, concurrency race testing, and SSH verification.',
		summary:
			'A standalone Go binary bridging NATed field edge devices without public IP addresses to central servers behind cloudflared using HMAC-authenticated WebSocket streams.',
		metrics: [
			{ value: '684 MiB/s', label: 'Loopback throughput verified under go test -race' },
			{ value: '30 streams', label: 'Concurrent multiplexed connections tested' },
			{ value: 'Full SSH', label: 'Interactive remote shell verified over Cloudflare Edge' }
		],
		problem:
			'Field Raspberry Pi gateways sit behind mobile CGNAT routers without public IPs, making direct SSH maintenance or raw TCP diagnostics impossible without heavyweight VPN daemons.',
		architecture:
			'Single-binary Go client/server framing raw TCP byte streams over WebSocket connections through Cloudflare Tunnel, protected by HMAC request authentication.',
		decisions: [
			{
				choice: 'Zero-dependency Go binary framing raw TCP over WebSocket',
				alternative: 'Installing full mesh VPN clients on constrained edge nodes',
				rationale:
					'Piggybacks cleanly on existing Cloudflare HTTP/WebSocket ingress with one static binary and minimal memory overhead.'
			}
		],
		verification: [
			'go test -race passing at 684 MiB/s loopback with 30 parallel connections and live SSH session tests'
		],
		limitations: [
			'Internal engineering utility without a public web UI; planned candidate for open-source cleanup on GitHub.'
		],
		techStack: ['Go', 'WebSocket', 'TCP/IP', 'HMAC', 'Cloudflare Tunnel', 'go test -race'],
		diagramKind: 'avtp',
		sourceNote: 'Internal networking tool; benchmarked with go test -race.'
	},
	{
		slug: 'ghostops',
		code: 'LAB-01',
		title: 'GhostOps & Replay Lab',
		subtitle: 'Self-healing SRE agent workflow with 8-scenario deterministic evaluation harness',
		classification: 'AI Systems / SRE Lab',
		tier: 'lab',
		status: 'prototype',
		statusLabel: 'Lab / Archived',
		domains: ['product', 'devops'],
		period: '2026',
		organization: 'Independent Engineering Research',
		role: 'System Architect & Developer',
		ownershipNote: 'Built the Go/FastAPI orchestration, Redis Streams event pipeline, Qdrant playbook memory, approval gates, and 8-scenario Replay Lab.',
		summary:
			'A 4-service Go + FastAPI incident response system paired with an 8-scenario Replay Lab to measure non-deterministic LLM remediation agents safely before production.',
		metrics: [
			{ value: '8 scenarios', label: 'Reproducible incident Replay Lab benchmark suite' },
			{ value: '4 services', label: 'Go + FastAPI + Redis Streams + SSE + Qdrant' },
			{ value: 'Human gate', label: 'Explicit approval required for high-risk actions' }
		],
		problem:
			'You cannot wait for real production outages to evaluate whether an autonomous SRE agent chooses safe remediations or repeats stale playbooks.',
		architecture:
			'Go and FastAPI services coordinate detection, causal graph tracing, Qdrant playbook retrieval, and SSE live status updates over Redis Streams with human approval checkpoints.',
		decisions: [
			{
				choice: 'Dedicated 8-scenario Replay Lab + human approval gates',
				alternative: 'Prompt-only evaluation against ad-hoc log snippets',
				rationale:
					'Exposed a real Redis Streams consumer-group timeout reclaim bug (Heisenbug) and quantified risky-action blocking.'
			}
		],
		whatBroke: ['ghostops-heisenbug'],
		verification: [
			'Replay Lab regression tests covering remediation success, tool usage, memory reuse, and risky-action blocking'
		],
		limitations: [
			'Public demo tunnel (ghostops.pavernor.site) is currently offline; archived as an engineering case study.'
		],
		techStack: ['Go', 'FastAPI', 'Python', 'Redis Streams', 'SSE', 'PostgreSQL', 'Qdrant', 'Docker'],
		diagramKind: 'ghostops',
		sourceNote: 'Research prototype; evaluation architecture documented.'
	},
	{
		slug: 'notemae',
		code: 'LAB-02',
		title: 'Notemae',
		subtitle: 'Hybrid pgvector + constraint-based fragrance discovery platform',
		classification: 'AI Search / Full-Stack',
		tier: 'lab',
		status: 'prototype',
		statusLabel: 'Lab / Archived',
		domains: ['product'],
		period: '2026',
		organization: 'Independent Product Build',
		role: 'Full-Stack Developer',
		ownershipNote: 'Built the Go Clean Architecture backend (pgx), PostgreSQL/pgvector hybrid filtering, FastAPI/LLM reranking layer, and Next.js SSR UI.',
		summary:
			'A bilingual ID/EN perfume discovery platform combining pgvector semantic similarity with strict budget/note constraint filtering and bounded LLM reranking.',
		metrics: [
			{ value: 'Hybrid RAG', label: 'Vector similarity bounded by deterministic SQL constraints' },
			{ value: 'ID / EN', label: 'Parses natural fragrance queries in both languages' }
		],
		problem:
			'Pure pgvector similarity search surfaced scent-similar perfumes that violated explicit user price ceilings and excluded notes.',
		architecture:
			'Go Clean Architecture API using pgx + PostgreSQL/pgvector + Redis, coupled with a FastAPI/Qwen reranking layer that falls back cleanly to deterministic scoring.',
		decisions: [
			{
				choice: 'Deterministic SQL constraint filter before bounded LLM reranking',
				alternative: 'Unconstrained vector top-K fed directly to LLM',
				rationale:
					'Guarantees budget and ingredient constraints are never hallucinated away.'
			}
		],
		verification: ['Tested constraint satisfaction across mixed Indonesian/English query inputs'],
		limitations: ['Archived lab build; notemae.pavernor.site is currently offline.'],
		techStack: ['Go', 'pgx', 'PostgreSQL', 'pgvector', 'Next.js', 'FastAPI', 'Redis', 'Docker'],
		sourceNote: 'Archived independent product experiment.'
	},
	{
		slug: 'lecsens',
		code: 'SYS-06',
		title: 'LecSens Water Monitor',
		subtitle: 'Multi-tenant water-quality compliance & threshold violation engine',
		classification: 'Environmental IoT (Integrated into Portal IoT)',
		tier: 'lab',
		status: 'research-archived',
		statusLabel: 'Integrated / Archived (Aug 2026)',
		domains: ['iot', 'product'],
		period: '2024 – 2026',
		organization: 'MCI Laboratory ITS',
		role: 'Backend Engineer',
		ownershipNote: 'Built core Go Clean Architecture backend modules, multi-tenant RBAC, threshold violation checks, and Redis caching integrated with Portal IoT SSO.',
		summary:
			'Environmental water-quality compliance backend evaluating regulatory sensor thresholds directly on ingestion with multi-tenant audit trails.',
		metrics: [
			{ value: 'On-ingest', label: 'Real-time threshold violation checks during telemetry intake' },
			{ value: 'Portal SSO', label: 'Integrated as a live tenant application inside Portal IoT' }
		],
		problem:
			'Regulated environmental monitoring cannot wait for nightly batch jobs to detect heavy-metal or water-quality threshold breaches.',
		architecture:
			'Go Clean Architecture services separating asset management, user/tenant isolation, and regulator violation modules across PostgreSQL, InfluxDB, and Redis.',
		decisions: [
			{
				choice: 'Evaluate regulatory thresholds synchronously on ingestion',
				alternative: 'Nightly cron batch aggregation',
				rationale: 'Produces immediate violation alerts and tamper-evident audit records.'
			}
		],
		verification: ['CI security scanning (Trivy, gosec) and Portal IoT SSO integration'],
		limitations: ['Lab deployment archived alongside Portal IoT after Aug 2026.'],
		techStack: ['Go', 'PostgreSQL', 'InfluxDB', 'Redis', 'Docker', 'JWT', 'gosec', 'Trivy'],
		sourceNote: 'MCI Laboratory ITS research platform.'
	}
];

export function getProjectBySlug(slug: string): Project | undefined {
	return projects.find((p) => p.slug === slug);
}
