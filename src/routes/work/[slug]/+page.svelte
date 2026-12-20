<script lang="ts">
	import Action from '$lib/components/ui/Action.svelte';
	import ProjectDiagram from '$lib/components/sections/ProjectDiagram.svelte';
	import type { Project } from '$lib/types';

	let { data } = $props();
	const project = $derived(data.project);
	const relatedFindings = $derived(data.relatedFindings);
	const prevProject = $derived(data.prevProject);
	const nextProject = $derived(data.nextProject);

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

			<h1 class="display title">{project.title}</h1>
			<p class="subtitle">{project.subtitle}</p>
			<p class="lead">{project.summary}</p>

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
		<section class="section section--alt">
			<div class="sheet">
				<h2 class="kicker sec-kicker">Architecture diagram & verified captures</h2>
				<div class="media-grid mt-6">
					{#if project.diagramKind}
						<figure class="panel media-card">
							<div class="diagram-wrap">
								<ProjectDiagram kind={project.diagramKind} />
							</div>
							<figcaption class="mono caption">
								System topology — {project.title} ({project.code})
							</figcaption>
						</figure>
					{/if}

					{#each project.screenshots ?? [] as shot (shot.src)}
						<figure class="panel media-card">
							<img
								src={shot.src}
								alt={shot.alt}
								width={shot.width}
								height={shot.height}
								loading="lazy"
							/>
							<figcaption class="mono caption">{shot.caption}</figcaption>
						</figure>
					{/each}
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
		<div class="sheet two-col">
			<div class="panel prose-card">
				<h2 class="kicker sec-kicker">05 · Verification evidence</h2>
				<ul class="bullet-list mt-4">
					{#each project.verification as line (line)}
						<li>{line}</li>
					{/each}
				</ul>
			</div>

			<div class="panel prose-card">
				<h2 class="kicker sec-kicker">06 · Honest scope & known limitations</h2>
				<ul class="bullet-list mt-4">
					{#each project.limitations as line (line)}
						<li>{line}</li>
					{/each}
				</ul>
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

	.title {
		font-size: clamp(2rem, 4.4vw, 3.2rem);
		color: var(--ink);
	}

	.subtitle {
		margin-top: 8px;
		font-size: 1.08rem;
		font-weight: 560;
		color: var(--accent);
	}

	.lead {
		margin-top: 14px;
	}

	.meta-bar {
		margin-top: 26px;
		padding: 16px 20px;
		display: grid;
		gap: 16px;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
	}

	.meta-bar dt {
		font-size: var(--fs-meta);
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.meta-bar dd {
		margin-top: 4px;
		font-size: 0.9rem;
		color: var(--ink);
	}

	.kpi-strip {
		margin-top: 16px;
		display: grid;
		gap: 12px;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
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

	.media-grid {
		display: grid;
		gap: 18px;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	}

	.media-card {
		overflow: hidden;
		margin: 0;
	}

	.diagram-wrap {
		background: var(--paper);
		border-bottom: 1px solid var(--line);
	}

	.media-card img {
		width: 100%;
		height: auto;
		display: block;
		border-bottom: 1px solid var(--line);
	}

	.caption {
		padding: 10px 14px;
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.two-col {
		display: grid;
		gap: 18px;
		grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
	}

	.prose-card {
		padding: 22px 24px;
	}

	.decisions-grid {
		display: grid;
		gap: 14px;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
	}

	.decision-card {
		padding: 18px 20px;
	}

	.chosen {
		font-size: var(--fs-small);
		font-weight: 620;
		color: var(--ink);
	}

	.alt {
		margin-top: 6px;
		font-size: var(--fs-meta);
		color: var(--ink-3);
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
		padding: 20px 22px;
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
		margin-top: 14px;
		display: grid;
		gap: 12px;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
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
	}

	.bullet-list {
		padding-left: 18px;
		color: var(--ink-2);
		display: grid;
		gap: 10px;
		font-size: 0.94rem;
		line-height: 1.56;
	}

	.foot-panel {
		padding: 22px 24px;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: 20px;
	}

	.stack-list {
		font-size: 0.8rem;
		color: var(--ink);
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
		margin-top: 20px;
		display: grid;
		gap: 14px;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
	}

	.pager-link {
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
	}
</style>
