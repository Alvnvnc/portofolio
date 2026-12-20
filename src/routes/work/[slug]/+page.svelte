<script lang="ts">
	import Action from '$lib/components/ui/Action.svelte';
	import ProjectDiagram from '$lib/components/sections/ProjectDiagram.svelte';
	import type { Project, ProjectEvidence } from '$lib/types';

	let { data } = $props();
	const project = $derived(data.project);
	const relatedFindings = $derived(data.relatedFindings);
	const prevProject = $derived(data.prevProject);
	const nextProject = $derived(data.nextProject);

	type EvidenceItem = ProjectEvidence & { id: string; label: string };

	const evidenceItems = $derived.by((): EvidenceItem[] => {
		if (project.evidence?.length) {
			return project.evidence.map((item, index) => ({
				...item,
				id: `curated-${index + 1}`,
				label: 'Curated record'
			}));
		}

		const captures: EvidenceItem[] = (project.screenshots ?? []).map((shot, index) => ({
			id: `capture-${index + 1}`,
			label: 'Visual capture',
			claim: shot.caption,
			detail: shot.alt,
			source: `${shot.width} × ${shot.height} project image · ${shot.src}`,
			caveat:
				project.status === 'live'
					? 'Project capture, not a live status monitor; use the production URL for current behavior.'
					: project.status === 'research-archived'
						? 'Archived point-in-time capture; not current production telemetry.'
						: 'Prototype or lab capture; not evidence of production availability.',
			captureId: shot.id ?? String(index + 1)
		}));

		if (captures.length) return captures;

		return project.verification.map((line, index) => ({
			id: `verification-${index + 1}`,
			label: 'Verification note',
			claim: line,
			detail: `Verification note ${index + 1} of ${project.verification.length} for ${project.code}.`,
			source: project.sourceNote,
			caveat: 'Project-record statement; no public log or artifact URL is implied unless separately linked.'
		}));
	});
	const verificationInRegister = $derived(
		!project.evidence?.length && !(project.screenshots?.length)
	);
	const evidenceNote = $derived(
		project.evidence?.length
			? 'Curated claims stay attached to a named capture or record, with scope and caveats visible beside them.'
			: project.screenshots?.length
				? 'Visual captures are separated from verification notes. Project-record claims are not presented as public logs.'
				: 'No visual capture is attached. The available verification record and its source boundary are shown without implying a public artifact.'
	);

	function statusClass(status: Project['status']): string {
		if (status === 'live') return 'badge badge--ok';
		if (status === 'prototype') return 'badge badge--navy';
		return 'badge badge--warn';
	}

	const SITE = 'https://alvnvnc.site';
	const url = $derived(`${SITE}/work/${project.slug}`);

	const schema = $derived({
		'@context': 'https://schema.org',
		'@type': 'TechArticle',
		headline: `${project.title} — ${project.subtitle}`,
		description: project.summary,
		url,
		author: {
			'@type': 'Person',
			'@id': `${SITE}/#person`,
			name: 'Alvin Vincent Oswald Reba'
		},
		keywords: project.techStack.join(', ')
	});
</script>

<svelte:head>
	<title>{project.title} ({project.code}) — Case Study | Alvin Vincent</title>
	<meta name="description" content={project.summary} />
	<link rel="canonical" href={url} />
	<meta property="og:title" content={`${project.title} — Engineering Case Study`} />
	<meta property="og:description" content={project.summary} />
	<meta property="og:type" content="article" />
	<meta property="og:url" content={url} />
	<meta
		property="og:image"
		content={project.screenshots?.[0]?.src ? `${SITE}${project.screenshots[0].src}` : `${SITE}/images/og-card.png`}
	/>
	{@html `<script type="application/ld+json">${JSON.stringify(schema)}</script>`}
</svelte:head>

<article>
	<section class="case-head">
		<div class="sheet">
			<div class="crumb-row mono">
				<a href="/work">← all systems</a>
				<span>/</span>
				<span>{project.code}</span>
				<span>·</span>
				<span>{project.classification}</span>
			</div>

			<div class="badge-row">
				<span class={statusClass(project.status)}>{project.statusLabel}</span>
				<span class="badge badge--navy">{project.tier.toUpperCase()}</span>
				<span class="mono period">{project.period}</span>
			</div>

			<div class="head-grid">
				<div>
					<h1 class="display title">{project.title}</h1>
					<p class="subtitle">{project.subtitle}</p>
				</div>
				<p class="lead head-lead">{project.summary}</p>
			</div>

			<dl class="meta-bar panel">
				<div>
					<dt class="mono">Organization</dt>
					<dd>{project.organization}</dd>
				</div>
				<div>
					<dt class="mono">Role</dt>
					<dd>{project.role}</dd>
				</div>
				<div>
					<dt class="mono">Ownership</dt>
					<dd>{project.ownershipNote}</dd>
				</div>
				{#if project.links?.live}
					<div>
						<dt class="mono">Production URL</dt>
						<dd>
							<a class="link mono" href={project.links.live} target="_blank" rel="noopener noreferrer">
								{project.links.live.replace(/^https?:\/\//, '')} ↗
							</a>
						</dd>
					</div>
				{:else if project.links?.liveNote}
					<div>
						<dt class="mono">Runtime Status</dt>
						<dd>{project.links.liveNote}</dd>
					</div>
				{/if}
			</dl>

			<dl class="kpi-strip">
				{#each project.metrics as metric (metric.label)}
					<div class="panel kpi-cell">
						<dt class="mono">{metric.value}</dt>
						<dd>{metric.label}</dd>
					</div>
				{/each}
			</dl>
		</div>
	</section>

	{#if project.diagramKind || project.screenshots?.length}
		<section class="section section--alt media-section">
			<div class="sheet">
				<div class="section-heading">
					<h2 class="kicker sec-kicker">Architecture diagram & evidence captures</h2>
					<p class="section-note">
						Detailed system boundaries with scroll-safe labels. Attached captures open at original
						resolution and remain point-in-time evidence.
					</p>
				</div>

				<div class="media-layout">
					{#if project.diagramKind}
						<figure class="panel media-card diagram-card">
							<!-- Focus is intentional: keyboard users need to scroll wide diagrams. -->
							<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
							<div
								class="diagram-wrap"
								tabindex="0"
								role="region"
								aria-label="Architecture diagram; scroll horizontally on narrow screens"
							>
								<ProjectDiagram kind={project.diagramKind} detailed />
							</div>
							<p class="diagram-scroll-note mono">
								Wide diagram: scroll horizontally to inspect every node.
							</p>
							<figcaption class="mono caption">
								<span>System topology — {project.title} ({project.code})</span>
								<span>Topology and delivery context · not a live deployment monitor.</span>
							</figcaption>
						</figure>
					{/if}

					{#if project.screenshots?.length}
						<div class="capture-grid">
							{#each project.screenshots as shot, index (shot.src)}
								<figure
									id="capture-{shot.id ?? index + 1}"
									class="panel media-card capture-card"
								>
									<a
										class="capture-link"
										href={shot.src}
										target="_blank"
										rel="noopener noreferrer"
										aria-label="Open full-resolution image: {shot.alt}"
									>
										<img
											src={shot.src}
											alt={shot.alt}
											width={shot.width}
											height={shot.height}
											loading="lazy"
											decoding="async"
										/>
										<span class="capture-action mono">
											<span>Open full-resolution capture</span>
											<span aria-hidden="true">↗</span>
										</span>
									</a>
									<figcaption class="mono caption">
										<span>{shot.caption}</span>
										<span class="capture-meta">
											{project.code} · project capture · {shot.width} × {shot.height} source
										</span>
									</figcaption>
								</figure>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</section>
	{/if}

	<section class="section">
		<div class="sheet two-col">
			<div class="panel prose-card">
				<h2 class="kicker sec-kicker">01 · Problem & operational constraint</h2>
				<p class="body-copy mt-4">{project.problem}</p>
			</div>

			<div class="panel prose-card">
				<h2 class="kicker sec-kicker">02 · System architecture</h2>
				<p class="body-copy mt-4">{project.architecture}</p>
			</div>
		</div>
	</section>

	<section class="section section--alt">
		<div class="sheet">
			<h2 class="kicker sec-kicker">03 · Engineering decisions & tradeoffs</h2>
			<div class="decisions-grid mt-6">
				{#each project.decisions as item (item.choice)}
					<div class="panel decision-card">
						<p class="mono chosen">CHOICE: {item.choice}</p>
						<p class="mono alt">Alternative considered: {item.alternative}</p>
						<p class="rationale">{item.rationale}</p>
					</div>
				{/each}
			</div>
		</div>
	</section>

	{#if relatedFindings.length > 0}
		<section class="section">
			<div class="sheet">
				<h2 class="kicker sec-kicker">04 · What broke in audit & how it was hardened</h2>
				<div class="findings-list mt-6">
					{#each relatedFindings as finding (finding.id)}
						<article class="panel finding-card">
							<div class="finding-head">
								<span
									class="badge"
									class:badge--p0={finding.severity === 'P0'}
									class:badge--warn={finding.severity === 'OPS' || finding.severity === 'BUG'}
								>
									{finding.severity}
								</span>
								<span class="mono finding-id">{finding.id}</span>
								<span class="mono finding-date">{finding.date}</span>
							</div>
							<h3 class="finding-title">{finding.title}</h3>
							<dl class="finding-dl">
								<div>
									<dt class="mono">Evidence</dt>
									<dd>{finding.evidence}</dd>
								</div>
								<div>
									<dt class="mono">Initial failure mode</dt>
									<dd>{finding.initialState}</dd>
								</div>
								<div>
									<dt class="mono">Production risk</dt>
									<dd>{finding.risk}</dd>
								</div>
								<div>
									<dt class="mono">Fix & CI/runtime guard</dt>
									<dd>{finding.fixAndGuard}</dd>
								</div>
							</dl>
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	<section class="section" class:section--alt={relatedFindings.length > 0}>
		<div class="sheet">
			<div class="section-heading">
				<h2 class="kicker sec-kicker">05 · Verification evidence</h2>
				<p class="section-note">{evidenceNote}</p>
			</div>

			{#if evidenceItems.length}
				<div class="evidence-grid">
					{#each evidenceItems as item, index (item.id)}
						<article class="panel evidence-item">
							<div class="evidence-top mono">
								<span>{item.label}</span>
								<span>E-{String(index + 1).padStart(2, '0')}</span>
							</div>
							<h3 class="evidence-claim">{item.claim}</h3>
							<p class="evidence-detail">{item.detail}</p>
							<dl class="evidence-dl">
								<div>
									<dt class="mono">Source</dt>
									<dd>{item.source}</dd>
								</div>
								<div>
									<dt class="mono">Scope / caveat</dt>
									<dd>{item.caveat}</dd>
								</div>
							</dl>
							{#if item.captureId}
								<a class="evidence-link mono" href="#capture-{item.captureId}">
									View source capture <span aria-hidden="true">↓</span>
								</a>
							{/if}
						</article>
					{/each}
				</div>
			{/if}

			<p class="evidence-boundary">
				<span class="mono">Source boundary</span>
				<span>
					{project.sourceNote} · {relatedFindings.length} linked audit {relatedFindings.length === 1
						? 'finding'
						: 'findings'} · {project.verification.length} verification {project.verification.length === 1
						? 'note'
						: 'notes'}.
				</span>
			</p>

			<div class="two-col verification-notes" class:verification-single={verificationInRegister}>
				{#if !verificationInRegister}
					<div class="panel prose-card">
						<h3 class="kicker sec-kicker">Checks & guards</h3>
						<ol class="verification-list">
							{#each project.verification as line, index (line)}
								<li>
									<span class="mono verification-id">V-{String(index + 1).padStart(2, '0')}</span>
									<p>{line}</p>
								</li>
							{/each}
						</ol>
					</div>
				{/if}

				<div class="panel prose-card">
					<h3 class="kicker sec-kicker">Honest scope & known limitations</h3>
					<ul class="bullet-list">
						{#each project.limitations as line (line)}
							<li>{line}</li>
						{/each}
					</ul>
				</div>
			</div>
		</div>
	</section>

	<section class="section" class:section--alt={relatedFindings.length === 0}>
		<div class="sheet">
			<div class="panel foot-panel">
				<div>
					<h2 class="kicker sec-kicker">Stack & Verification Source</h2>
					<p class="mono stack-list mt-3">{project.techStack.join(' · ')}</p>
					<p class="source-note mt-3">{project.sourceNote}</p>
				</div>
				<div class="foot-actions">
					<Action href="/engineering" variant="secondary">Engineering Standards</Action>
					<Action href="/#contact" variant="primary">Ask about this build</Action>
				</div>
			</div>

			<nav class="pager" aria-label="Adjacent case studies">
				<a class="panel pager-link" href="/work/{prevProject.slug}">
					<span class="mono pager-dir">← Previous system</span>
					<span class="pager-name">{prevProject.title}</span>
				</a>
				<a class="panel pager-link pager-next" href="/work/{nextProject.slug}">
					<span class="mono pager-dir">Next system →</span>
					<span class="pager-name">{nextProject.title}</span>
				</a>
			</nav>
		</div>
	</section>
</article>

<style>
	article {
		background: var(--paper);
		color: var(--ink);
	}

	article .sheet {
		max-width: 1440px;
	}

	.section {
		padding-top: clamp(30px, 4vw, 48px);
	}

	.section-heading {
		display: grid;
		gap: 10px;
		align-items: start;
	}

	.section-note {
		max-width: 66ch;
		color: var(--ink-2);
		font-size: 0.92rem;
		line-height: 1.55;
	}

	.case-head {
		padding-top: calc(var(--topbar-h) + clamp(28px, 5vh, 48px));
		padding-bottom: clamp(32px, 5vh, 52px);
	}

	.crumb-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		font-size: 0.76rem;
		color: var(--ink-3);
		margin-bottom: 16px;
	}

	.crumb-row a {
		color: var(--ink-2);
		text-decoration: none;
	}

	.crumb-row a:hover {
		color: var(--signal);
	}

	.badge-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-bottom: 14px;
	}

	.period {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.head-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 18px;
		align-items: start;
	}

	.title {
		max-width: 18ch;
		font-size: clamp(2rem, 4.4vw, 3.2rem);
		color: var(--ink);
		text-wrap: balance;
	}

	.subtitle {
		max-width: 48ch;
		margin-top: 10px;
		font-size: 1.08rem;
		font-weight: 560;
		line-height: 1.45;
		color: var(--accent);
	}

	.head-lead {
		max-width: 66ch;
		margin-top: 0;
	}

	.meta-bar {
		margin-top: 28px;
		padding: 18px 20px;
		display: grid;
		gap: 18px 20px;
		grid-template-columns: minmax(0, 1fr);
	}

	.meta-bar dt {
		font-size: var(--fs-meta);
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.meta-bar dd {
		margin-top: 4px;
		font-size: 0.9rem;
		line-height: 1.5;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	.kpi-strip {
		margin-top: 16px;
		display: grid;
		gap: 12px;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.kpi-cell {
		padding: 14px 16px;
	}

	.kpi-cell dt {
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--accent);
	}

	.kpi-cell dd {
		margin-top: 4px;
		font-size: 0.84rem;
		color: var(--ink-2);
	}

	.sec-kicker {
		color: var(--accent);
	}

	.media-layout {
		display: grid;
		gap: 20px;
		margin-top: 26px;
	}

	.media-card {
		min-width: 0;
		overflow: hidden;
		margin: 0;
	}

	.diagram-wrap {
		padding: clamp(20px, 3vw, 36px);
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		background: var(--paper);
		border-bottom: 1px solid var(--line);
		scrollbar-color: var(--line-ui) var(--paper-2);
	}

	.diagram-wrap:focus-visible,
	.capture-link:focus-visible {
		outline-offset: -4px;
	}

	.diagram-scroll-note {
		display: none;
		margin: 0;
		padding: 10px 14px;
		border-bottom: 1px solid var(--line);
		background: var(--accent-soft);
		color: var(--ink-2);
		font-size: var(--fs-meta);
		line-height: 1.45;
	}

	.capture-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 20px;
	}

	.capture-card {
		scroll-margin-top: calc(var(--topbar-h) + 20px);
	}

	.capture-link {
		display: block;
		background: var(--paper);
		color: var(--signal);
		text-decoration: none;
	}

	.media-card img {
		display: block;
		width: 100%;
		height: auto;
		border-bottom: 1px solid var(--line);
		background: var(--paper-2);
	}

	.capture-action {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 14px;
		border-bottom: 1px solid var(--line);
		background: var(--accent-soft);
		font-size: var(--fs-meta);
		line-height: 1.4;
		transition: background-color 120ms ease, color 120ms ease;
	}

	.capture-link:hover .capture-action {
		background: var(--accent);
		color: #ffffff;
	}

	.caption {
		display: grid;
		gap: 6px;
		padding: 14px 16px;
		font-size: var(--fs-meta);
		line-height: 1.55;
		color: var(--ink-2);
		overflow-wrap: anywhere;
	}

	.capture-meta,
	.diagram-card .caption span + span {
		color: var(--ink-3);
	}

	.two-col {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 18px;
	}

	.two-col.verification-single {
		grid-template-columns: minmax(0, 1fr);
	}

	.prose-card {
		min-width: 0;
		padding: 22px 24px;
	}

	.decisions-grid {
		display: grid;
		gap: 14px;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
	}

	.decision-card {
		min-width: 0;
		padding: 20px 22px;
	}

	.chosen {
		font-size: var(--fs-small);
		font-weight: 620;
		line-height: 1.5;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	.alt {
		margin-top: 6px;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
		overflow-wrap: anywhere;
	}

	.rationale {
		margin-top: 10px;
		font-size: 0.92rem;
		color: var(--ink-2);
		line-height: 1.56;
	}

	.findings-list {
		display: grid;
		gap: 14px;
	}

	.finding-card {
		min-width: 0;
		padding: 22px 24px;
	}

	.finding-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	.finding-id,
	.finding-date {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.finding-title {
		margin-top: 10px;
		font-size: 1.12rem;
		font-weight: 650;
		color: var(--ink);
	}

	.finding-dl {
		margin-top: 16px;
		display: grid;
		gap: 14px 18px;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
	}

	.finding-dl dt {
		font-size: var(--fs-meta);
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.finding-dl dd {
		margin-top: 4px;
		font-size: 0.9rem;
		color: var(--ink-2);
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.evidence-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 16px;
		margin-top: 24px;
	}

	.evidence-item {
		display: flex;
		min-width: 0;
		flex-direction: column;
		padding: 20px 22px;
	}

	.evidence-top {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		color: var(--ink-3);
		font-size: var(--fs-meta);
		letter-spacing: 0.06em;
		line-height: 1.4;
		text-transform: uppercase;
	}

	.evidence-claim {
		margin-top: 14px;
		color: var(--ink);
		font-size: 1.06rem;
		font-weight: 650;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}

	.evidence-detail {
		margin-top: 8px;
		color: var(--ink-2);
		font-size: 0.93rem;
		line-height: 1.58;
	}

	.evidence-dl {
		display: grid;
		gap: 12px;
		margin-top: 16px;
		padding-top: 14px;
		border-top: 1px solid var(--line-ui);
	}

	.evidence-dl dt {
		color: var(--ink-3);
		font-size: var(--fs-meta);
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.evidence-dl dd {
		margin-top: 4px;
		color: var(--ink-2);
		font-size: 0.88rem;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.evidence-link {
		display: inline-flex;
		align-self: flex-start;
		align-items: center;
		gap: 6px;
		margin-top: auto;
		padding-top: 16px;
		color: var(--signal);
		font-size: var(--fs-small);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.evidence-boundary {
		display: grid;
		gap: 6px;
		margin-top: 18px;
		padding: 14px 16px;
		border-left: 3px solid var(--accent);
		background: var(--accent-soft);
		color: var(--ink-2);
		font-size: 0.88rem;
		line-height: 1.55;
	}

	.evidence-boundary .mono {
		color: var(--accent-soft-ink);
		font-size: var(--fs-meta);
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.verification-notes {
		margin-top: 20px;
	}

	.verification-list {
		display: grid;
		gap: 0;
		margin-top: 16px;
		padding: 0;
		list-style: none;
	}

	.verification-list li {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr);
		gap: 10px;
		padding-block: 12px;
		border-top: 1px solid var(--line-ui);
	}

	.verification-id {
		padding-top: 3px;
		color: var(--accent);
		font-size: var(--fs-meta);
	}

	.verification-list p {
		color: var(--ink-2);
		font-size: 0.92rem;
		line-height: 1.55;
		overflow-wrap: anywhere;
	}

	.bullet-list {
		display: grid;
		gap: 10px;
		margin-top: 16px;
		padding-left: 18px;
		color: var(--ink-2);
		font-size: 0.94rem;
		line-height: 1.56;
	}

	.foot-panel {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: 20px;
		padding: 22px 24px;
	}

	.foot-panel > div {
		min-width: 0;
	}

	.stack-list {
		color: var(--ink);
		font-size: 0.8rem;
		line-height: 1.6;
		overflow-wrap: anywhere;
	}

	.source-note {
		font-size: 0.88rem;
		color: var(--ink-3);
		max-width: 62ch;
	}

	.foot-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.pager {
		display: grid;
		gap: 14px;
		margin-top: 20px;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
	}

	.pager-link {
		min-width: 0;
		padding: 16px 20px;
		text-decoration: none;
		display: flex;
		flex-direction: column;
		gap: 6px;
		transition: border-color 120ms ease;
	}

	.pager-link:hover {
		border-color: var(--accent);
	}

	.pager-next {
		text-align: right;
	}

	.pager-dir {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.pager-name {
		font-weight: 640;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	@media (min-width: 640px) {
		.meta-bar {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 900px) {
		.head-grid {
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
			gap: clamp(28px, 4vw, 56px);
			align-items: end;
		}

		.head-lead {
			padding-bottom: 4px;
		}

		.section-heading {
			display: flex;
			align-items: end;
			justify-content: space-between;
			gap: 28px;
		}

		.section-note {
			max-width: 52ch;
			text-align: right;
		}

		.two-col {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.two-col.verification-single {
			grid-template-columns: minmax(0, 1fr);
		}

		.capture-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.capture-card:last-child:nth-child(odd) {
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 1000px) {
		.kpi-strip {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.evidence-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 1100px) {
		.meta-bar {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	@media (max-width: 700px) {
		.section {
			padding-top: 28px;
		}

		.diagram-scroll-note {
			display: block;
		}

		.prose-card,
		.finding-card {
			padding: 20px;
		}

		.evidence-item {
			padding: 18px;
		}
	}

	@media (max-width: 480px) {
		article .sheet {
			padding-inline: 16px;
		}

		.meta-bar {
			padding: 16px;
		}

		.kpi-strip {
			gap: 8px;
		}

		.kpi-cell {
			padding: 12px;
		}

		.kpi-cell dt {
			overflow-wrap: anywhere;
		}

		.pager-next {
			text-align: left;
		}
	}
</style>
