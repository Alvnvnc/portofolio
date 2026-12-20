import type { LensConfig, NavItem, PersonalInfo, ProofMetric } from '$lib/types';

export const personalInfo: PersonalInfo = {
	name: 'Alvin Reba',
	displayName: 'Alvin Vincent Oswald Reba',
	fullName: 'Alvin Vincent Oswald Reba',
	headline: 'Backend-deep product and systems engineer.',
	tagline:
		'I design Go backends, TypeScript web interfaces, and automated release pipelines for production systems.',
	location: 'Surabaya, Indonesia (UTC+7)',
	origin: 'Jayapura, Papua',
	availability: 'Open to full-time backend, product, or systems engineering roles',
	email: 'alvnvincent30@gmail.com',
	github: 'https://github.com/Alvnvnc',
	linkedin: 'https://www.linkedin.com/in/alvin-reba',
	website: 'https://alvnvnc.site',
	lastVerified: '2026-12-17'
};

// Hanya tujuan yang benar-benar ada dan bekerja. Sebelumnya `/#experience` dan
// `/#contact` menunjuk id yang tidak ada di landing page, jadi diklik tidak
// memindahkan apa pun. Experience ada di /resume, kontak di /#contact-section.
export const navItems: NavItem[] = [
	{ id: 'work', label: 'Work', href: '/work' },
	{ id: 'engineering', label: 'Engineering', href: '/engineering' },
	{ id: 'experience', label: 'Experience', href: '/resume#experience' },
	{ id: 'contact', label: 'Contact', href: '/#contact-section' }
];

export const proofMetrics: ProofMetric[] = [
	{
		value: '3 live',
		label: 'Production deployments',
		detail: 'MIS Dolphin, Narvex CMS, and Nodara active now'
	},
	{
		value: '377,236+',
		label: 'Sensor runs logged',
		detail: '10-second polling interval on POME Pond 1'
	},
	{
		value: '896+',
		label: 'RBAC matrix cells',
		detail: 'Verified with 15/15 HTTP security rails on Dolphin'
	},
	{
		value: '2,192',
		label: 'Automated unit tests',
		detail: 'Backed by real-Postgres integration & live UAT'
	}
];

export const audienceLenses: LensConfig[] = [
	{
		id: 'all',
		label: 'All',
		kicker: 'BACKEND-DEEP PRODUCT & SYSTEMS ENGINEER',
		headline: 'Backend-deep product and systems engineer.',
		summary:
			'I design Go backends, TypeScript web interfaces, and automated release gates. Over the past year I have shipped production software for a swimming academy, an exhibition contractor, and an industrial IoT research lab in Surabaya.',
		projectOrder: ['mis-dolphin', 'pome-portal-iot', 'narvex', 'nodara-gapura', 'avtp-tunnel', 'ghostops', 'notemae', 'lecsens']
	},
	{
		id: 'product',
		label: 'Product / Full-Stack',
		kicker: 'PRODUCT & FULL-STACK ENGINEER · GO + TYPESCRIPT',
		headline: 'End-to-end product engineering from schema to production UI.',
		summary:
			'I own features across PostgreSQL data models, Go Clean Architecture services, Next.js / TypeScript interfaces, and live UAT verification—so what ships to users holds up under billing, role boundaries, and daily operations.',
		projectOrder: ['mis-dolphin', 'narvex', 'pome-portal-iot', 'notemae', 'nodara-gapura', 'ghostops', 'avtp-tunnel', 'lecsens']
	},
	{
		id: 'devops',
		label: 'DevOps & Release',
		kicker: 'RELEASE, CI/CD & INFRASTRUCTURE ENGINEERING',
		headline: 'Deterministic pipelines, hardened containers, and atomic rollbacks.',
		summary:
			'I wire 4-stage GitLab CI/CD gates (go test -race, SonarQube, gosec, Trivy), package Go services into distroless non-root images under 50 MB, and replace fragile deployment scripts with atomic Kubernetes rollbacks.',
		projectOrder: ['pome-portal-iot', 'mis-dolphin', 'avtp-tunnel', 'nodara-gapura', 'narvex', 'ghostops', 'lecsens', 'notemae']
	},
	{
		id: 'iot',
		label: 'IoT & Systems',
		kicker: 'INDUSTRIAL IOT, TELEMETRY & EDGE SYSTEMS',
		headline: 'Multi-protocol sensor ingestion, edge agents, and time-series pipelines.',
		summary:
			'Graduate of Informatics ITS (Thesis Grade A on containerized POME monitoring). Built multi-tenant IoT SSO gateways, 5-protocol benchmarks on Raspberry Pi 4, idempotent systemd edge agents, and NAT-traversal TCP tunnels.',
		projectOrder: ['pome-portal-iot', 'nodara-gapura', 'avtp-tunnel', 'mis-dolphin', 'lecsens', 'ghostops', 'narvex', 'notemae']
	}
];
