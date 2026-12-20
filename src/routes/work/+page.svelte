<script lang="ts">
	import SectionHead from '$lib/components/ui/SectionHead.svelte';
	import Action from '$lib/components/ui/Action.svelte';
	import ProjectDiagram from '$lib/components/sections/ProjectDiagram.svelte';
	import { projects } from '$lib/data/portfolio';
	import type { AudienceLens, Project, ProjectTier } from '$lib/types';

	let domainFilter = $state<AudienceLens>('all');
	let tierFilter = $state<'all' | ProjectTier>('all');

	const domainOptions: { id: AudienceLens; label: string }[] = [
		{ id: 'all', label: 'All domains' },
		{ id: 'product', label: 'Product / SaaS' },
		{ id: 'devops', label: 'DevOps / Infra' },
		{ id: 'iot', label: 'IoT / Research' }
	];

	const tierOptions: { id: 'all' | ProjectTier; label: string }[] = [
		{ id: 'all', label: 'All tiers (8)' },
		{ id: 'flagship', label: 'Flagship (3)' },
		{ id: 'secondary', label: 'Secondary (3)' },
		{ id: 'lab', label: 'Lab / Archived (2)' }
	];

	const filteredProjects = $derived(
		projects.filter((project) => {
			const matchDomain = domainFilter === 'all' || project.domains.includes(domainFilter);
			const matchTier = tierFilter === 'all' || project.tier === tierFilter;
			return matchDomain && matchTier;
		})
	);

	function statusClass(status: Project['status']): string {
		if (status === 'live') return 'badge badge--ok';
		if (status === 'prototype') return 'badge badge--navy';
		return 'badge badge--warn';
	}

	const SITE = 'https://alvnvnc.site';
</script>

<svelte:head>
	<title>Systems & Case Studies (8) — Alvin Vincent</title>
	<meta
		name="description"
		content="Production case studies and architectural benchmarks across multi-tenant SaaS, Go backends, IoT telemetry ingestion, Cloudflare Tunnel tooling, and verification-first DevOps."
	/>
	<link rel="canonical" href={`${SITE}/work`} />
</svelte:head>

<section class="page-head">
	<div class="sheet">
		<a class="back mono" href="/">← back to home</a>
		<SectionHead
			index="01"
			label="Work Index · 8 Systems"
			short="Work"
			title="Production builds, infrastructure tools, and research pipelines"
			note="Every system is separated cleanly by tier, ownership scope, and verified live or archived status."
		/>

		<div class="filters panel" aria-label="Filter projects">
			<div class="filter-group" role="group" aria-label="Domain filter">
				<span class="mono filter-lbl">Domain:</span>
				{#each domainOptions as opt (opt.id)}
					<button
						type="button"
						class="pill mono"
						class:active={domainFilter === opt.id}
						aria-pressed={domainFilter === opt.id}
						onclick={() => (domainFilter = opt.id)}
					>
						{opt.label}
					</button>
				{/each}
			</div>

			<div class="filter-group" role="group" aria-label="Tier filter">
				<span class="mono filter-lbl">Tier:</span>
				{#each tierOptions as opt (opt.id)}
					<button
						type="button"
						class="pill mono"
						class:active={tierFilter === opt.id}
						aria-pressed={tierFilter === opt.id}
						onclick={() => (tierFilter = opt.id)}
					>
						{opt.label}
					</button>
				{/each}
			</div>
		</div>

		<div class="work-grid">
			{#each filteredProjects as project (project.slug)}
				<article class="panel card">
					<div class="visual-box">
						{#if project.screenshots?.length}
							<img
								src={project.screenshots[0].src}
								alt={project.screenshots[0].alt}
								width={project.screenshots[0].width}
								height={project.screenshots[0].height}
								loading="lazy"
							/>
						{:else if project.diagramKind}
							<ProjectDiagram kind={project.diagramKind} />
						{/if}
						<span class="mono tier-tag">{project.tier.toUpperCase()} · {project.code}</span>
					</div>

					<div class="card-body">
						<div class="card-meta">
							<span class={statusClass(project.status)}>{project.statusLabel}</span>
							<span class="mono period">{project.period}</span>
						</div>

						<h2 class="card-title">
							<a href="/work/{project.slug}">{project.title}</a>
						</h2>
						<p class="card-sub">{project.subtitle}</p>
						<p class="card-summary">{project.summary}</p>
						<p class="mono ownership">{project.ownershipNote}</p>

						<dl class="metrics">
							{#each project.metrics.slice(0, 3) as m (m.label)}
								<div class="metric">
									<dt class="mono">{m.value}</dt>
									<dd>{m.label}</dd>
								</div>
							{/each}
						</dl>

						<p class="mono stack">{project.techStack.slice(0, 6).join(' · ')}</p>

						<div class="card-actions">
							<Action href="/work/{project.slug}" variant="primary">Read case study</Action>
							{#if project.links?.live}
								<a
									class="ext-link mono"
									href={project.links.live}
									target="_blank"
									rel="noopener noreferrer"
								>
									Live ↗
								</a>
							{/if}
						</div>
					</div>
				</article>
			{:else}
				<div class="panel empty">
					<p class="body-copy">No projects match that combination of domain and tier filters.</p>
					<button
						type="button"
						class="pill mono active mt-4"
						onclick={() => {
							domainFilter = 'all';
							tierFilter = 'all';
						}}
					>
						Reset filters
					</button>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.page-head {
		padding-top: calc(var(--topbar-h) + clamp(28px, 5vh, 48px));
		padding-bottom: clamp(56px, 7vh, 88px);
	}

	.back {
		display: inline-block;
		font-size: var(--fs-small);
		color: var(--ink-3);
		text-decoration: none;
		margin-bottom: 18px;
	}

	.back:hover {
		color: var(--signal);
	}

	.filters {
		margin-top: 26px;
		padding: 14px 18px;
		display: flex;
		flex-wrap: wrap;
		gap: 14px 26px;
		align-items: center;
	}

	.filter-group {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.filter-lbl {
		font-size: var(--fs-meta);
		text-transform: uppercase;
		color: var(--ink-3);
		margin-right: 4px;
	}

	.pill {
		border: 1px solid var(--line);
		background: var(--paper);
		color: var(--ink-2);
		border-radius: var(--radius-sm);
		padding: 5px 10px;
		font-size: var(--fs-meta);
		cursor: pointer;
		transition: border-color 120ms ease, background-color 120ms ease, color 120ms ease;
	}

	.pill:hover {
		border-color: var(--accent);
		color: var(--ink);
	}

	.pill.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #ffffff;
	}

	.work-grid {
		margin-top: 24px;
		display: grid;
		gap: 20px;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
	}

	.card {
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.visual-box {
		position: relative;
		aspect-ratio: 16 / 9;
		background: var(--paper-2);
		border-bottom: 1px solid var(--line);
		overflow: hidden;
	}

	.visual-box img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top;
		display: block;
	}

	.tier-tag {
		position: absolute;
		top: 10px;
		left: 10px;
		background: rgb(247 247 245 / 0.94);
		border: 1px solid var(--line);
		color: var(--accent);
		font-size: var(--fs-label);
		padding: 3px 8px;
		border-radius: var(--radius-sm);
	}

	.card-body {
		padding: 20px 22px 22px;
		display: flex;
		flex-direction: column;
		flex: 1;
	}

	.card-meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
	}

	.period {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.card-title {
		margin-top: 12px;
		font-size: 1.28rem;
		font-weight: 680;
		line-height: 1.24;
		color: var(--ink);
	}

	.card-title a {
		color: inherit;
		text-decoration: none;
	}

	.card-title a:hover {
		color: var(--signal);
	}

	.card-sub {
		margin-top: 4px;
		font-size: 0.88rem;
		color: var(--accent);
		font-weight: 540;
	}

	.card-summary {
		margin-top: 10px;
		font-size: 0.93rem;
		color: var(--ink-2);
		line-height: 1.58;
	}

	.ownership {
		margin-top: 10px;
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.metrics {
		margin-top: 16px;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
		padding: 12px 0;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}

	.metric dt {
		font-size: 0.92rem;
		font-weight: 650;
		color: var(--ink);
	}

	.metric dd {
		font-size: var(--fs-meta);
		color: var(--ink-3);
		line-height: 1.3;
		margin-top: 2px;
	}

	.stack {
		margin-top: 14px;
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.card-actions {
		margin-top: auto;
		padding-top: 18px;
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.ext-link {
		font-size: var(--fs-small);
		color: var(--signal);
		text-decoration: none;
	}

	.ext-link:hover {
		text-decoration: underline;
	}

	.empty {
		padding: 28px;
		grid-column: 1 / -1;
	}
</style>
