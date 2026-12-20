<script lang="ts">
	import Action from '$lib/components/ui/Action.svelte';
	import {
		credentials,
		education,
		experiences,
		personalInfo,
		projects,
		skillGroups
	} from '$lib/data/portfolio';
	import type { AudienceLens } from '$lib/types';

	/** Label tautan diambil dari URL-nya supaya teks dan href tidak bisa berbeda. */
	const linkLabel = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');

	let focusLens = $state<AudienceLens>('all');

	const roleHighlights: { id: AudienceLens; label: string; summary: string }[] = [
		{
			id: 'all',
			label: 'Balanced Full Profile',
			summary:
				'Informatics graduate (ITS, Aug 2026) building Go backends, PostgreSQL multi-tenant products, IoT ingestion pipelines, and verified Docker/Kubernetes infrastructure.'
		},
		{
			id: 'product',
			label: 'Backend / Product Focus',
			summary:
				'Product-minded Go & TypeScript engineer focused on clean API contracts, RBAC, PostgreSQL query safety, automated billing state machines, and Next.js/SvelteKit interfaces.'
		},
		{
			id: 'devops',
			label: 'DevOps / Platform Focus',
			summary:
				'Infrastructure & release engineer experienced with Kubernetes/k3s homelab, Traefik/Cloudflare Tunnel ingress, Gitea CI/CD four-stage gates, and container security hardening.'
		},
		{
			id: 'iot',
			label: 'IoT / Systems Focus',
			summary:
				'Systems engineer who authored a 15-chapter Informatics thesis benchmarking Go telemetry fan-in across HTTP, WebSocket, CoAP, MQTT, and FCP under clean architecture.'
		}
	];

	const activeRole = $derived(
		roleHighlights.find((r) => r.id === focusLens) ?? roleHighlights[0]
	);

	const orderedProjects = $derived.by(() => {
		const lens = focusLens;
		if (lens === 'all') return projects.slice(0, 6);
		return [
			...projects.filter((p) => p.domains.includes(lens)),
			...projects.filter((p) => !p.domains.includes(lens))
		].slice(0, 6);
	});

	function triggerPrint() {
		if (typeof window !== 'undefined') {
			window.print();
		}
	}

	const SITE = 'https://alvnvnc.site';
</script>

<svelte:head>
	<title>Resume / CV — Alvin Vincent Oswald Reba</title>
	<meta
		name="description"
		content="Single-Source-of-Truth engineering CV of Alvin Vincent Oswald Reba: Education (B.Sc. Informatics ITS, GPA 3.34), production experience, flagship systems, and verified skills."
	/>
	<link rel="canonical" href={`${SITE}/resume`} />
</svelte:head>

<section class="resume-wrap">
	<div class="sheet">
		<div class="toolbar no-print">
			<a class="back mono" href="/">← back to portfolio</a>

			<div class="toolbar-right">
				<div class="focus-group" role="group" aria-label="Role highlight focus">
					{#each roleHighlights as opt (opt.id)}
						<button
							type="button"
							class="pill mono"
							class:active={focusLens === opt.id}
							aria-pressed={focusLens === opt.id}
							onclick={() => (focusLens = opt.id)}
						>
							{opt.label}
						</button>
					{/each}
				</div>

				<button type="button" class="print-btn mono" onclick={triggerPrint}>
					Print / Save PDF
				</button>
			</div>
		</div>

		<div class="panel cv-sheet">
			<header class="cv-head">
				<div>
					<h1 class="display cv-name">{personalInfo.fullName}</h1>
					<p class="cv-role">{personalInfo.headline}</p>
					<p class="cv-summary">{activeRole.summary}</p>
				</div>

				<ul class="cv-contact mono">
					<li>{personalInfo.location} · Origin: {personalInfo.origin}</li>
					<li>
						<a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
					</li>
					<li>
						<a href={personalInfo.website} target="_blank" rel="noopener noreferrer">
							{linkLabel(personalInfo.website)}
						</a>
					</li>
					<li>
						<a href={personalInfo.github} target="_blank" rel="noopener noreferrer">
							{linkLabel(personalInfo.github)}
						</a>
					</li>
					<li>
						<a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">
							{linkLabel(personalInfo.linkedin)}
						</a>
					</li>
				</ul>
			</header>

			<section class="cv-sec">
				<h2 class="kicker cv-kicker">Education</h2>
				{#each education as edu (edu.institution)}
					<div class="cv-entry">
						<div class="entry-row">
							<h3>{edu.institution} — {edu.degree} in {edu.field}</h3>
							<span class="mono period">{edu.period.start} – {edu.period.end}</span>
						</div>
						<p class="mono sub-line">
							{edu.faculty} · GPA {edu.gpa} · Thesis Grade: {edu.thesisGrade}
						</p>
						<p class="thesis-line">
							<strong>Undergraduate Thesis:</strong> "{edu.thesisTitle}"
						</p>
						<ul class="cv-bullets">
							{#each edu.highlights as h (h)}
								<li>{h}</li>
							{/each}
						</ul>
					</div>
				{/each}
			</section>

			<section class="cv-sec" id="experience">
				<h2 class="kicker cv-kicker">Engineering Experience</h2>
				{#each experiences as exp (exp.id)}
					<div class="cv-entry">
						<div class="entry-row">
							<h3>{exp.position} — {exp.company}</h3>
							<span class="mono period">{exp.period.start} – {exp.period.end}</span>
						</div>
						<p class="mono sub-line">
							{exp.engagementType} · {exp.location}
						</p>
						<p class="entry-desc">{exp.description}</p>
						<ul class="cv-bullets">
							{#each exp.achievements as ach (ach)}
								<li>{ach}</li>
							{/each}
						</ul>
					</div>
				{/each}
			</section>

			<section class="cv-sec">
				<h2 class="kicker cv-kicker">Selected Systems ({activeRole.label})</h2>
				<div class="cv-projects">
					{#each orderedProjects as proj (proj.slug)}
						<div class="cv-proj">
							<div class="entry-row">
								<h3>
									<a href="/work/{proj.slug}">{proj.title}</a>
									<span class="mono proj-tag">({proj.code} · {proj.statusLabel})</span>
								</h3>
								<span class="mono period">{proj.period}</span>
							</div>
							<p class="mono sub-line">
								{proj.role} · {proj.ownershipNote}
							</p>
							<p class="entry-desc">{proj.summary}</p>
							<p class="mono proj-stack">{proj.techStack.join(' · ')}</p>
						</div>
					{/each}
				</div>
			</section>

			<section class="cv-sec">
				<h2 class="kicker cv-kicker">Technical Stack</h2>
				<div class="skills-cols">
					{#each skillGroups as group (group.id)}
						<div>
							<h3 class="skill-group-title">{group.title}</h3>
							<p class="skill-items">{group.items.join(' · ')}</p>
						</div>
					{/each}
				</div>
			</section>

			<section class="cv-sec">
				<h2 class="kicker cv-kicker">Verified Credentials & Languages</h2>
				<div class="cred-grid">
					{#each credentials as cred (cred.label)}
						<div class="cred-item">
							<span class="mono cred-lbl">{cred.label}</span>
							<strong class="cred-val">{cred.value}</strong>
							<span class="cred-det">{cred.detail}</span>
						</div>
					{/each}
				</div>
			</section>
		</div>

		<div class="bottom-bar no-print">
			<p class="mono verified-note">
				SSoT synchronized with repository data · Last verified {personalInfo.lastVerified}
			</p>
			<div class="flex flex-wrap gap-3">
				<Action href="/work" variant="secondary">Inspect 8 Case Studies</Action>
				<Action href="/#contact" variant="primary">Contact directly</Action>
			</div>
		</div>
	</div>
</section>

<style>
	.resume-wrap {
		padding-top: calc(var(--topbar-h) + clamp(24px, 4vh, 40px));
		padding-bottom: clamp(48px, 6vh, 80px);
	}

	.toolbar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 14px;
		margin-bottom: 18px;
	}

	.back {
		font-size: var(--fs-small);
		color: var(--ink-3);
		text-decoration: none;
	}

	.back:hover {
		color: var(--signal);
	}

	.toolbar-right {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	.focus-group {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.pill {
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--ink-2);
		border-radius: var(--radius-sm);
		padding: 6px 10px;
		font-size: var(--fs-meta);
		cursor: pointer;
	}

	.pill.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #ffffff;
	}

	.print-btn {
		border: 1px solid var(--signal);
		background: var(--signal);
		color: #ffffff;
		border-radius: var(--radius-sm);
		padding: 6px 13px;
		font-size: var(--fs-small);
		font-weight: 560;
		cursor: pointer;
	}

	.print-btn:hover {
		background: var(--accent);
		border-color: var(--accent);
	}

	.cv-sheet {
		padding: clamp(24px, 4vw, 44px);
		background: #ffffff;
	}

	.cv-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 20px;
		padding-bottom: 22px;
		border-bottom: 2px solid var(--accent);
	}

	.cv-name {
		font-size: clamp(1.75rem, 3.4vw, 2.35rem);
		color: var(--ink);
	}

	.cv-role {
		margin-top: 4px;
		font-size: 1.02rem;
		font-weight: 600;
		color: var(--accent);
	}

	.cv-summary {
		margin-top: 10px;
		max-width: 64ch;
		font-size: 0.92rem;
		color: var(--ink-2);
		line-height: 1.56;
	}

	/* Di perangkat sentuh, tiap kontak jadi target 44px penuh (sebelumnya 26px). */
	@media (pointer: coarse) {
		.cv-contact a {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}

	.cv-contact {
		list-style: none;
		padding: 0;
		margin: 0;
		font-size: var(--fs-small);
		color: var(--ink-2);
		display: grid;
		gap: 4px;
		align-content: start;
	}

	.cv-contact a {
		color: var(--signal);
		text-decoration: none;
	}

	.cv-contact a:hover {
		text-decoration: underline;
	}

	.cv-sec {
		scroll-margin-top: calc(var(--topbar-h) + 12px);
		margin-top: 24px;
		padding-top: 20px;
		border-top: 1px solid var(--line);
	}

	.cv-kicker {
		color: var(--accent);
		margin-bottom: 12px;
	}

	.cv-entry + .cv-entry,
	.cv-proj + .cv-proj {
		margin-top: 18px;
		padding-top: 16px;
		border-top: 1px dashed var(--line);
	}

	.entry-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px 16px;
	}

	.entry-row h3 {
		font-size: 1.02rem;
		font-weight: 660;
		color: var(--ink);
	}

	.entry-row h3 a {
		color: inherit;
		text-decoration: none;
	}

	.entry-row h3 a:hover {
		color: var(--signal);
		text-decoration: underline;
	}

	.proj-tag {
		font-size: var(--fs-meta);
		font-weight: 500;
		color: var(--ink-3);
	}

	.period {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.sub-line {
		margin-top: 3px;
		font-size: 0.76rem;
		color: var(--ink-3);
	}

	.thesis-line,
	.entry-desc {
		margin-top: 6px;
		font-size: 0.91rem;
		color: var(--ink-2);
		line-height: 1.54;
	}

	.proj-stack {
		margin-top: 6px;
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.cv-bullets {
		margin-top: 8px;
		padding-left: 18px;
		font-size: 0.9rem;
		color: var(--ink-2);
		display: grid;
		gap: 4px;
		line-height: 1.5;
	}

	.skills-cols {
		display: grid;
		gap: 16px;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
	}

	.skill-group-title {
		font-size: 0.94rem;
		font-weight: 640;
		color: var(--ink);
	}

	.skill-items {
		margin-top: 6px;
		font-size: 0.88rem;
		color: var(--ink-2);
		line-height: 1.55;
	}

	.cred-grid {
		display: grid;
		gap: 14px;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
	}

	.cred-item {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.cred-lbl {
		font-size: var(--fs-meta);
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.cred-val {
		font-size: 0.96rem;
		color: var(--ink);
	}

	.cred-det {
		font-size: 0.84rem;
		color: var(--ink-2);
	}

	.bottom-bar {
		margin-top: 20px;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 14px;
	}

	.verified-note {
		font-size: 0.76rem;
		color: var(--ink-3);
	}

	@media print {
		.no-print {
			display: none !important;
		}
		.resume-wrap {
			padding-top: 0;
			padding-bottom: 0;
		}
		.cv-sheet {
			border: none;
			box-shadow: none;
			padding: 0;
		}
	}
</style>
