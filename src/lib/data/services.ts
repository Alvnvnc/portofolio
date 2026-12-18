import type { Faq, Service } from '$lib/types';

export const services: Service[] = [
	{
		id: 'backend-dev',
		code: 'SVC-01',
		title: 'Backend Development',
		description:
			'Go APIs and domain services with Clean Architecture, reversible migrations, and real-database tests.',
		techStack: ['Go', 'PostgreSQL', 'Redis', 'Docker'],
		longDescription:
			'Production backend systems structured in three clean layers with explicit repository contracts, atomic transactions, and automated verification before deployment.',
		features: [
			'Clean Architecture separating delivery, usecase, and repository layers',
			'Capability-based RBAC and JWT/RS256 authentication',
			'PostgreSQL schema design, partial unique indexes, and reversible migrations',
			'Structured logging, health checks, and distroless container packaging',
			'Unit and real-PostgreSQL integration testing wired into CI'
		],
		process: [
			'Clarify domain invariants and data model constraints',
			'Define API contracts and permission matrix',
			'Implement core slices with automated tests',
			'Security review, load check, and production rollout'
		],
		relatedProjects: ['mis-dolphin', 'pome-portal-iot'],
		seo: {
			title: 'Backend Development Services | Go & PostgreSQL | Alvin Reba',
			description:
				'Backend engineering in Go and PostgreSQL with Clean Architecture, RBAC, and automated CI verification.',
			keywords: ['backend developer', 'golang developer', 'clean architecture', 'REST API', 'PostgreSQL']
		}
	},
	{
		id: 'api-design',
		code: 'SVC-02',
		title: 'API Design & Integration',
		description:
			'Multi-tenant REST APIs, gateway routing, WhatsApp OTP, and third-party service integrations.',
		techStack: ['REST', 'JWT', 'RBAC', 'Webhooks'],
		longDescription:
			'Consistent, documented API contracts connecting web portals, mobile clients, and external payment or messaging gateways with strict authorization boundaries.',
		features: [
			'Resource-action permission guards and ownership verification',
			'JWT access/refresh token rotation and anti-enumeration endpoints',
			'Rate limiting and idempotent webhook/payment handling',
			'Bruno / OpenAPI test collections for frontend integration'
		],
		process: [
			'Specify endpoints, error shapes, and permission boundaries',
			'Implement auth, validation, and audit trails',
			'Run non-destructive security & integration tests',
			'Deliver clean client integration documentation'
		],
		relatedProjects: ['mis-dolphin', 'narvex'],
		seo: {
			title: 'API Design & Integration | Alvin Reba',
			description: 'Multi-tenant REST API design, JWT authentication, RBAC, and third-party integrations in Go.',
			keywords: ['API design', 'REST API', 'JWT authentication', 'RBAC', 'Go API']
		}
	},
	{
		id: 'iot-data',
		code: 'SVC-03',
		title: 'IoT & Telemetry Systems',
		description:
			'Edge-to-cloud sensor pipelines: MQTT/CoAP/HTTP ingestion, InfluxDB storage, and threshold alerting.',
		techStack: ['InfluxDB', 'PostgreSQL', 'MQTT', 'Raspberry Pi'],
		longDescription:
			'Industrial telemetry backends built for reliable sensor collection, multi-protocol ingestion, edge-node registration, and real-time compliance alerting.',
		features: [
			'Scheduled high-frequency sensor collection and time-series storage',
			'Idempotent Raspberry Pi systemd edge agents',
			'Threshold violation monitoring and operational dashboards',
			'NAT-traversal TCP/SSH tunneling across Cloudflare Edge'
		],
		process: [
			'Analyze sensor protocols, polling cadence, and failure modes',
			'Split relational metadata (PostgreSQL) from time-series (InfluxDB)',
			'Build ingestion, alerting, and edge registration',
			'Deploy with Prometheus/Grafana observability'
		],
		relatedProjects: ['pome-portal-iot', 'nodara-gapura'],
		seo: {
			title: 'IoT & Telemetry Systems | Alvin Reba',
			description: 'Industrial IoT backend systems using Go, Python edge agents, MQTT, and InfluxDB.',
			keywords: ['IoT backend', 'InfluxDB', 'MQTT', 'Raspberry Pi', 'telemetry']
		}
	},
	{
		id: 'devops',
		code: 'SVC-04',
		title: 'CI/CD & Container Hardening',
		description:
			'GitLab CI/CD quality gates, SonarQube/gosec/Trivy scans, distroless images, and Traefik TLS.',
		techStack: ['Docker', 'Kubernetes', 'GitLab CI/CD', 'Traefik'],
		longDescription:
			'Repeatable release automation combining static security gates, minimal non-root containers, reversible migrations, and atomic Kubernetes rollouts.',
		features: [
			'4-stage CI pipelines (test -race, SonarQube, gosec, Trivy)',
			'Multi-stage distroless/nonroot Go container builds',
			'Atomic Kubernetes Kustomize rollouts with DORA metadata',
			'Linux VPS orchestration with Docker Compose and Traefik HTTPS'
		],
		process: [
			'Audit current build, secret, and deploy scripts',
			'Harden container images and HTTP security headers',
			'Automate quality/security gates and release runbooks',
			'Verify live smoke tests and rollback path'
		],
		relatedProjects: ['pome-portal-iot', 'mis-dolphin'],
		seo: {
			title: 'CI/CD & Container Hardening | Alvin Reba',
			description: 'Docker distroless hardening, GitLab CI/CD security gates, Kubernetes, and Traefik TLS.',
			keywords: ['DevOps', 'GitLab CI/CD', 'Kubernetes', 'Docker distroless', 'Traefik']
		}
	},
	{
		id: 'full-stack',
		code: 'SVC-05',
		title: 'Full-Stack Web Delivery',
		description:
			'Complete product delivery combining Go APIs, Next.js or SvelteKit interfaces, and VPS deployment.',
		techStack: ['Go', 'Next.js', 'SvelteKit', 'TypeScript'],
		longDescription:
			'End-to-end delivery for operational portals and custom CMS platforms—spanning schema design, backend APIs, TypeScript UI, and production deployment.',
		features: [
			'Relational data modeling and clean API contracts',
			'TypeScript SSR interfaces (Next.js App Router or SvelteKit)',
			'Bilingual i18n, technical SEO, and WCAG-compliant UI',
			'Automated tests and live production verification'
		],
		process: [
			'Define core workflow and measurable day-one scope',
			'Lock data schema and API contract first',
			'Deliver thin vertical slices you can test weekly',
			'Harden, deploy, and hand over documented code'
		],
		relatedProjects: ['mis-dolphin', 'narvex'],
		seo: {
			title: 'Full-Stack Web Delivery | Go & TypeScript | Alvin Reba',
			description: 'End-to-end product engineering with Go backends, Next.js/SvelteKit interfaces, and Docker.',
			keywords: ['full-stack developer', 'Go developer', 'Next.js developer', 'SvelteKit', 'Indonesia']
		}
	}
];

export const faqs: Faq[] = [
	{
		question: 'What roles are you targeting right now?',
		answer:
			'Full-time Backend (Go), Product / Full-Stack (Go + TypeScript/Next.js), and Systems/IoT or Release Engineering roles—based in Surabaya, open to relocation across Indonesia or remote.'
	},
	{
		question: 'Is source code available for the production systems?',
		answer:
			'Client and lab repositories (MIS Dolphin, Narvex, POME) are private under contract. On calls or interviews, I walk through sanitized architecture contracts, migrations, and audit diffs.'
	},
	{
		question: 'Are you available for freelance or scoped project builds?',
		answer:
			'Yes, selectively when scope and timeline are clear. Full-time engineering roles are my primary focus; project inquiries can use the Services catalog linked in the footer.'
	}
];
