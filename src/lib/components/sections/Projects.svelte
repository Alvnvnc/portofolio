<script lang="ts">
	import { audienceLenses, projects } from '$lib/data/portfolio';
	import type { AudienceLens, Project } from '$lib/types';
	import SectionHead from '$lib/components/ui/SectionHead.svelte';
	import ProjectDiagram from '$lib/components/sections/ProjectDiagram.svelte';
	import { reveal } from '$lib/utils/motion';

	let { lens = 'all' }: { lens?: AudienceLens } = $props();

	let viewBySlug = $state<Record<string, 'preview' | 'diagram'>>({});

	const orderedProjects = $derived.by(() => {
		const order = audienceLenses.find((l) => l.id === lens)?.projectOrder ?? [];
		const rank = new Map(order.map((s, idx) => [s, idx]));
		return [...projects].sort((a, b) => (rank.get(a.slug) ?? 99) - (rank.get(b.slug) ?? 99));
	});

	const flagshipProjects = $derived(orderedProjects.filter((p) => p.tier === 'flagship').slice(0, 3));
	const secondaryProjects = $derived(orderedProjects.filter((p) => p.tier !== 'flagship'));

	function activeVisual(project: Project): 'preview' | 'diagram' {
		const pinned = viewBySlug[project.slug];
		if (pinned) return pinned;
		return project.screenshots?.length ? 'preview' : 'diagram';
	}
</script>

<section id="work" class="section">
	<div class="sheet">
		<div class="head-row">
			<SectionHead
				index="01"
				label="Selected Work"
				short="Work"
				title="Production systems & architecture"
				note="Three flagship platforms ordered for your selected role focus, backed by live deployments, audit logs, and measurable telemetry."
			/>
			<a class="all-link mono" href="/work">View all {projects.length} systems →</a>
		</div>

		<div class="flagships">
			{#each flagshipProjects as project, i (project.slug)}
				<article class="card panel" use:reveal={i * 40} data-reveal>
					<div class="card-meta">
						<span class="mono code">{project.code} · {project.period}</span>
						<span
							class="badge"
							class:badge--ok={project.status === 'live'}
							class:badge--navy={project.status === 'research-archived'}
							class:badge--warn={project.status === 'prototype'}
						>
							{project.statusLabel}
						</span>
					</div>

					<div class="card-grid">
						<div class="visual-pane">
							{#if project.screenshots?.length && project.diagramKind}
								<div class="pane-tabs" role="tablist" aria-label="{project.title} visual mode">
									<button
										type="button"
										role="tab"
										aria-selected={activeVisual(project) === 'preview'}
										class="ptab mono"
										class:active={activeVisual(project) === 'preview'}
										onclick={() => (viewBySlug[project.slug] = 'preview')}
									>
										Production UI
									</button>
									<button
										type="button"
										role="tab"
										aria-selected={activeVisual(project) === 'diagram'}
										class="ptab mono"
										class:active={activeVisual(project) === 'diagram'}
										onclick={() => (viewBySlug[project.slug] = 'diagram')}
									>
										Architecture
									</button>
								</div>
							{/if}

							<div class="plate">
								{#if activeVisual(project) === 'preview' && project.screenshots?.[0]}
									<img
										src={project.screenshots[0].src}
										alt={project.screenshots[0].alt}
										width={project.screenshots[0].width}
										height={project.screenshots[0].height}
										loading="lazy"
										decoding="async"
									/>
								{:else if project.diagramKind}
									<div class="diag-pad">
										<ProjectDiagram kind={project.diagramKind} />
									</div>
								{/if}
							</div>

							<p class="plate-cap mono">
								{#if activeVisual(project) === 'preview' && project.screenshots?.[0]}
									{project.screenshots[0].caption}
								{:else}
									System boundary diagram · {project.title}
								{/if}
							</p>
						</div>

						<div class="info-pane">
							<h3 class="ptitle">{project.title}</h3>
							<p class="org mono">{project.role} · {project.organization}</p>
							<p class="summary">{project.summary}</p>

							<dl class="metrics">
								{#each project.metrics.slice(0, 3) as m (m.label)}
									<div>
										<dt class="mono">{m.value}</dt>
										<dd>{m.label}</dd>
									</div>
								{/each}
							</dl>

							<p class="stack mono">{project.techStack.slice(0, 8).join(' · ')}</p>

							<div class="card-actions">
								<a class="case-link" href="/work/{project.slug}">Read case study →</a>
								{#if project.links?.live}
									<a
										class="live-link mono"
										href={project.links.live}
										target="_blank"
										rel="noopener noreferrer"
									>
										Live: {project.links.live.replace('https://', '')} ↗
									</a>
								{:else if project.links?.liveNote}
									<span class="live-note mono">{project.links.liveNote}</span>
								{/if}
							</div>
						</div>
					</div>
				</article>
			{/each}
		</div>

		<div class="index-box panel">
			<div class="index-head">
				<h3 class="kicker">Additional systems & lab prototypes</h3>
				<a class="mono link" href="/work">Full catalog →</a>
			</div>
			<div class="table-scroll">
				<table>
					<thead>
						<tr>
							<th scope="col">ID</th>
							<th scope="col">System</th>
							<th scope="col">Focus</th>
							<th scope="col">Status</th>
							<th scope="col">Link</th>
						</tr>
					</thead>
					<tbody>
						{#each secondaryProjects as item (item.slug)}
							<tr>
								<td class="mono dim">{item.code}</td>
								<td class="tname">
									<a class="link" href="/work/{item.slug}">{item.title}</a>
									<span class="tsub">{item.subtitle}</span>
								</td>
								<td class="mono dim">{item.techStack.slice(0, 4).join(' / ')}</td>
								<td class="mono">{item.statusLabel}</td>
								<td class="mono">
									{#if item.links?.live}
										<a class="link" href={item.links.live} target="_blank" rel="noopener noreferrer">live ↗</a>
									{:else}
										<a class="link" href="/work/{item.slug}">notes →</a>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>
</section>

<style>
	.head-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}

	.all-link {
		font-size: 0.8125rem;
		color: var(--signal);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.flagships {
		display: flex;
		flex-direction: column;
		gap: 28px;
		margin-top: 32px;
	}

	.card {
		padding: clamp(18px, 2.6vw, 28px);
	}

	.card-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding-bottom: 14px;
		border-bottom: 1px solid var(--line);
	}

	.code {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.card-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 24px;
		margin-top: 20px;
		align-items: start;
	}

	.pane-tabs {
		display: inline-flex;
		gap: 4px;
		margin-bottom: 10px;
		padding: 3px;
		background: var(--paper-2);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
	}

	.ptab {
		padding: 4px 10px;
		border: none;
		border-radius: 4px;
		background: transparent;
		color: var(--ink-3);
		font-size: var(--fs-small);
		cursor: pointer;
	}

	.ptab.active {
		background: var(--surface);
		color: var(--accent);
		font-weight: 600;
		box-shadow: var(--shadow-subtle);
	}

	.plate {
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}

	.plate img {
		display: block;
		width: 100%;
		height: auto;
	}

	.diag-pad {
		padding: 12px;
		background: var(--surface);
	}

	.plate-cap {
		margin-top: 8px;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.ptitle {
		font-size: clamp(1.35rem, 2.2vw, 1.75rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--ink);
	}

	.org {
		margin-top: 4px;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.summary {
		margin-top: 12px;
		font-size: 0.96rem;
		line-height: 1.62;
		color: var(--ink-2);
	}

	.metrics {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 10px;
		margin-top: 18px;
	}

	.metrics > div {
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		padding: 10px 12px;
	}

	.metrics dt {
		font-size: 1rem;
		font-weight: 680;
		color: var(--accent);
	}

	.metrics dd {
		margin-top: 2px;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--ink-2);
	}

	.stack {
		margin-top: 16px;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.card-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
		margin-top: 18px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}

	.case-link {
		display: inline-flex;
		align-items: center;
		padding: 7px 14px;
		border-radius: var(--radius-sm);
		background: var(--accent);
		color: var(--surface);
		font-size: 0.875rem;
		font-weight: 560;
		text-decoration: none;
	}

	.case-link:hover {
		background: var(--ink);
	}

	.live-link {
		font-size: 0.8125rem;
		color: var(--signal);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.live-note {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.index-box {
		margin-top: 32px;
		padding: 20px clamp(16px, 2.5vw, 24px);
	}

	.index-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.index-head h3 {
		color: var(--ink-2);
	}

	.table-scroll {
		margin-top: 12px;
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	th {
		text-align: left;
		font-family: var(--font-mono);
		font-size: var(--fs-small);
		font-weight: 550;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--ink-3);
		padding: 8px 12px 8px 0;
		border-bottom: 1px solid var(--line-ui);
	}

	td {
		padding: 11px 12px 11px 0;
		border-bottom: 1px solid var(--line);
		color: var(--ink-2);
		vertical-align: top;
	}

	tr:last-child td {
		border-bottom: none;
	}

	.tname {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 210px;
	}

	.tname a {
		font-weight: 600;
	}

	.tsub {
		font-size: 0.8125rem;
		color: var(--ink-3);
	}

	.dim {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	@media (min-width: 960px) {
		.card-grid {
			grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr);
			gap: 28px;
		}
	}
</style>
