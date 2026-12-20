export type AudienceLens = 'all' | 'product' | 'devops' | 'iot';
export type ProjectTier = 'flagship' | 'secondary' | 'lab';
export type ProjectStatus = 'live' | 'research-archived' | 'prototype';
export type DiagramKind =
	| 'dolphin'
	| 'pome'
	| 'portal'
	| 'narvex'
	| 'nodara'
	| 'avtp'
	| 'ghostops';

export interface PersonalInfo {
	name: string;
	displayName: string;
	fullName: string;
	headline: string;
	tagline: string;
	location: string;
	origin: string;
	availability: string;
	email: string;
	github: string;
	linkedin: string;
	website: string;
	lastVerified: string;
}

export interface LensConfig {
	id: AudienceLens;
	label: string;
	kicker: string;
	headline: string;
	summary: string;
	projectOrder: string[];
}

export interface ProofMetric {
	value: string;
	label: string;
	detail: string;
}

export interface ProjectMetric {
	value: string;
	label: string;
}

export interface ProjectDecision {
	choice: string;
	alternative: string;
	rationale: string;
}

export interface ProjectScreenshot {
	id?: string;
	src: string;
	alt: string;
	caption: string;
	width: number;
	height: number;
}

export interface ProjectEvidence {
	claim: string;
	detail: string;
	source: string;
	caveat: string;
	captureId?: string;
}

export interface Project {
	slug: string;
	code: string;
	title: string;
	subtitle: string;
	classification: string;
	tier: ProjectTier;
	status: ProjectStatus;
	statusLabel: string;
	domains: Exclude<AudienceLens, 'all'>[];
	period: string;
	organization: string;
	role: string;
	ownershipNote: string;
	summary: string;
	metrics: ProjectMetric[];
	problem: string;
	architecture: string;
	decisions: ProjectDecision[];
	whatBroke?: string[]; // references AuditFinding.id
	verification: string[];
	evidence?: ProjectEvidence[];
	limitations: string[];
	techStack: string[];
	diagramKind?: DiagramKind;
	screenshots?: ProjectScreenshot[];
	links?: {
		live?: string;
		liveNote?: string;
	};
	sourceNote: string;
}

export interface AuditFinding {
	id: string;
	severity: 'P0' | 'OPS' | 'BUG';
	title: string;
	system: string;
	date: string;
	evidence: string;
	initialState: string;
	risk: string;
	fixAndGuard: string;
}

export interface ContractRule {
	id: string;
	title: string;
	rule: string;
	why: string;
}

export interface VerificationStage {
	stage: string;
	title: string;
	checks: string[];
	gate: string;
}

export interface Experience {
	id: string;
	company: string;
	position: string;
	engagementType: string;
	period: {
		start: string;
		end: string;
	};
	location: string;
	description: string;
	achievements: string[];
	techStack: string[];
}

export interface Education {
	institution: string;
	faculty: string;
	degree: string;
	field: string;
	period: {
		start: string;
		end: string;
	};
	gpa: string;
	honors: string;
	thesisTitle: string;
	thesisGrade: string;
	highlights: string[];
}

export interface Credential {
	label: string;
	value: string;
	detail: string;
}

export interface SkillGroup {
	id: 'core' | 'shipped' | 'practices';
	title: string;
	note: string;
	items: string[];
}

export interface Service {
	id: string;
	code: string;
	title: string;
	description: string;
	techStack: string[];
	longDescription: string;
	features: string[];
	process: string[];
	relatedProjects: string[];
	seo: {
		title: string;
		description: string;
		keywords: string[];
	};
}

export interface NavItem {
	id: string;
	label: string;
	href: string;
}

export interface Faq {
	question: string;
	answer: string;
}
