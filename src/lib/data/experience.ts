import type { Credential, Education, Experience, SkillGroup } from '$lib/types';

export const experiences: Experience[] = [
	{
		id: 'tuca',
		company: 'PT Tuca Teknologi Indonesia (TUCA)',
		position: 'Full-Stack & Release Engineer',
		engagementType: 'Project-Based',
		period: { start: 'Aug 2026', end: 'Present' },
		location: 'Surabaya, Indonesia',
		description:
			'Leading end-to-end architecture, backend Go delivery, Next.js interfaces, security hardening, and production releases for client systems including MIS Dolphin (dolphinswimclub.id) and ongoing Narvex maintenance.',
		achievements: [
			'Architected 3-layer Go Clean Architecture backend (Gin, GORM, PostgreSQL 16, Redis, MinIO) with atomic TxManager transactions and 3 distroless non-root binaries (<50 MB)',
			'Delivered 4-step registration, pool seat scheduling, dual-layer QR + camera/GPS attendance, PDF report cards, billing/vouchers, and WhatsApp OTP integration',
			'Enforced CLAUDE.md contracts, 2,192 Vitest unit tests, 896+ cell RBAC matrix, 15/15 HTTP security rails, and live production UAT catching P0 payment & migration bugs'
		],
		techStack: ['Go 1.26', 'Next.js', 'TypeScript', 'PostgreSQL 16', 'Redis', 'MinIO', 'Docker Distroless', 'Traefik']
	},
	{
		id: 'narvex',
		company: 'Narvex (CV. Nara Exhibition Indonesia)',
		position: 'Full-Stack Developer',
		engagementType: 'Freelance (continued via TUCA)',
		period: { start: 'Sep 2025', end: 'Jul 2026' },
		location: 'Surabaya, Indonesia',
		description:
			'Replaced an inflexible third-party CMS with a custom Go REST API, schema-driven Next.js admin panel, and bilingual Indonesian/English SSR site.',
		achievements: [
			'Built Go REST API and PostgreSQL schema covering portfolios, services, journals, teams, clients, and media assets',
			'Implemented JWT auth with refresh-token rotation, admin/editor RBAC, side-by-side ID/EN draft authoring, and activity logs',
			'Configured standalone Linux VPS production deployment with Docker Compose and automated Traefik HTTPS'
		],
		techStack: ['Go', 'PostgreSQL', 'Next.js App Router', 'next-intl', 'Docker Compose', 'Traefik']
	},
	{
		id: 'mci-lab',
		company: 'MCI Laboratory, Dept. of Informatics ITS',
		position: 'Backend, IoT & DevOps Engineer',
		engagementType: 'Research & Lab Systems',
		period: { start: '2025', end: 'Aug 2026' },
		location: 'Surabaya, Indonesia',
		description:
			'Built multi-tenant IoT microservices (Portal IoT SSO, POME, LecSens), CI/CD pipelines, Kubernetes manifests, and supported lab server/workstation LAN infrastructure.',
		achievements: [
			'Designed 4 Go microservices (auth/SSO, access/RBAC, service registry, API gateway) isolating multi-tenant PostgreSQL, InfluxDB, and Redis stores',
			'Operated 377,236+ scheduled sensor collections (10s interval) and built a 5-protocol IoT benchmark runner (219 runs across HTTP, WS, CoAP, MQTT, binary FCP)',
			'Built 4-stage GitLab CI/CD (go test -race, SonarQube, gosec, Trivy, secret-strength gate, atomic K8s strategic patch) across Linux VPS, AWS EC2, and Kubernetes',
			'Managed lab IT support: Linux/Windows server & workstation setup, lab LAN networking, DNS/reverse proxy, and troubleshooting'
		],
		techStack: ['Go', 'Kubernetes', 'GitLab CI/CD', 'SonarQube', 'InfluxDB', 'PostgreSQL', 'MQTT', 'AWS EC2', 'Prometheus', 'Grafana']
	}
];

export const education: Education[] = [
	{
		institution: 'Institut Teknologi Sepuluh Nopember (ITS)',
		faculty: 'Faculty of Intelligent Electrical and Informatics Technology (FTEIC)',
		degree: 'B.Sc. (S.Kom.)',
		field: 'Informatics Engineering',
		period: { start: 'Aug 2022', end: 'Aug 2026' },
		gpa: '3.34 / 4.00',
		honors: 'Sangat Memuaskan (Very Satisfactory) · Graduated on time in 8 semesters (Wisuda 134)',
		thesisTitle:
			'Design and Development of a Container-Based Backend System for Monitoring Palm Oil Mill Effluent (POME) Quality Standards Using a DevOps Approach',
		thesisGrade: 'A',
		highlights: [
			'Strong upward trajectory: 3.64 average GPA across the final 3 semesters (50 credits) vs 3.18 across the first 5',
			'Grade A in Software Design, Object-Oriented Programming, System Audit, Digital Systems, Graph Theory, Mobile Programming, Practical Work (Kerja Praktik), and Final Project',
			'Coursework clusters: Software Engineering (3.69), Discrete & Structural Math (3.64), Systems & Security (3.50), Databases (3.50)'
		]
	}
];

export const credentials: Credential[] = [
	{
		label: 'Training',
		value: 'AMD AI Academy (Jul 2026)',
		detail: 'AI Agents 101: Building AI Agents with MCP and Open-Source Inference (Certified)'
	},
	{
		label: 'Organizations',
		value: 'Schematics NLC ITS 2023 · Church Music Ministry',
		detail: 'Technical Division Expert Staff (Schematics NLC) & active church instrumentalist/choir (2022–Present)'
	},
	{
		label: 'Languages',
		value: 'Indonesian (Native) · English (Working Proficiency)',
		detail: 'Official institutional score: ITS EFL Test 490 (Jun 2026, valid through Jun 2028)'
	}
];

export const skillGroups: SkillGroup[] = [
	{
		id: 'core',
		title: 'Daily Production Stack',
		note: 'Systems I design schemas, APIs, and production releases with every week.',
		items: [
			'Go (Gin, GORM, pgx)',
			'TypeScript',
			'Next.js (App Router)',
			'React & React Query',
			'PostgreSQL 16',
			'Redis',
			'Docker & Compose',
			'Traefik (TLS/Routing)',
			'GitLab CI/CD',
			'Linux (Ubuntu/VPS)'
		]
	},
	{
		id: 'shipped',
		title: 'Production, IoT & Observability',
		note: 'Shipped in live client portals, industrial telemetry, or lab clusters.',
		items: [
			'Kubernetes (Kustomize)',
			'InfluxDB (Time-Series)',
			'MinIO (S3 Storage)',
			'SvelteKit 5 & Tailwind',
			'Python (Edge Agent, FastAPI)',
			'MQTT (Mosquitto), CoAP, WS',
			'Prometheus & Grafana',
			'SonarQube, gosec & Trivy',
			'Vitest & Bruno API',
			'AWS EC2 & Cloudflare Tunnel'
		]
	},
	{
		id: 'practices',
		title: 'Architecture & Verification',
		note: 'Engineering invariants used to keep multi-role systems safe under change.',
		items: [
			'Clean Architecture (3-layer)',
			'Multi-Tenant RBAC & JWT/RS256',
			'Reversible SQL Migrations',
			'Real-DB Integration Testing',
			'HTTP Security Hardening (CSP/HSTS)',
			'Container Distroless / Non-Root',
			'Atomic K8s Rollouts & Runbooks',
			'AI-Assisted Code Audit (CLAUDE.md)'
		]
	}
];
