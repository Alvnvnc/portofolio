<script lang="ts">
	import { audienceLenses, personalInfo, proofMetrics } from '$lib/data/portfolio';
	import type { AudienceLens } from '$lib/types';
	import HeroTopology3D from '$lib/components/sections/HeroTopology3D.svelte';

	let { lens = 'all' }: { lens?: AudienceLens } = $props();

	const currentLens = $derived(audienceLenses.find((l) => l.id === lens) ?? audienceLenses[0]);
	const [firstName, ...restName] = personalInfo.name.split(' ');
	const liveSystems = ['MIS Dolphin', 'Narvex', 'Nodara'];
</script>

<section id="hero" class="hero" aria-labelledby="hero-name">
	<div class="grid">
		<div class="cell name-cell">
			<h1 id="hero-name" class="monument">{firstName}<br />{restName.join(' ')}</h1>
		</div>

		<div class="cell dither-cell">
			<div class="dithered under" aria-hidden="true"></div>
			<div class="stage">
				<HeroTopology3D {lens} />
			</div>
		</div>

		<div class="cell dither-cell dithered is-static" aria-hidden="true"></div>

		<div class="cell dark-cell">
			<div class="statement">
				<p class="head">{currentLens.headline}</p>
				<p class="body">{currentLens.summary}</p>
			</div>
			<a class="cta mono" href="/work">
				<span>Read the case studies</span>
				<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
					<path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4" />
				</svg>
			</a>
		</div>

		<div class="cell accent-cell">
			<p class="statement">{personalInfo.availability}.</p>
			<ul class="systems mono" aria-label="Systems in production">
				{#each liveSystems as name (name)}
					<li><span class="key" aria-hidden="true"></span>{name}</li>
				{/each}
			</ul>
		</div>
	</div>

	<dl class="metrics" aria-label="Verified production metrics">
		{#each proofMetrics as metric (metric.label)}
			<div class="metric">
				<dt>{metric.label}</dt>
				<dd class="mono value">{metric.value}</dd>
				<dd class="mono detail">{metric.detail}</dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	/*
	 * Grid poster terukur dari referensi 1440x900: bar 60px + 1px garis, lalu dua baris
	 * 420px; baris atas 720 | 720, baris bawah 720 | 360 | 360; padding sel 20px.
	 */
	.hero {
		background: var(--rule);
		color: var(--ink);
	}

	.grid {
		display: grid;
		grid-template-columns: 1fr;
		grid-auto-rows: auto;
		gap: 1px;
		background: var(--rule);
		border-bottom: 1px solid var(--rule);
	}

	.cell {
		min-width: 0;
		padding: 20px;
		background-color: var(--surface);
	}

	.name-cell {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}

	/* Referensi: "Aspen" setinggi 174px pada 1440 (12.08vw), line-height 1, tracking rapat. */
	.monument {
		margin: 0;
		font-size: clamp(4.2rem, 20vw, 12.5rem);
		font-weight: 400;
	}

	.dither-cell {
		position: relative;
		padding: 0;
		background-color: #ffffff;
	}

	.dither-cell.is-static {
		display: none;
	}

	.under {
		position: absolute;
		inset: 0;
	}

	.stage {
		position: absolute;
		inset: 0;
	}

	.dither-cell:not(.is-static) {
		aspect-ratio: 16 / 10;
	}

	.dark-cell,
	.accent-cell {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
	}

	.dark-cell {
		background: var(--cell-dark);
		color: #ffffff;
	}

	.accent-cell {
		background: var(--cell-accent);
		color: var(--ink);
	}

	.statement {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 450;
		line-height: 1.1;
		letter-spacing: -0.015em;
	}

	.body {
		margin: 14px 0 0;
		font-size: 1.0625rem;
		line-height: 1.35;
		letter-spacing: 0;
	}

	.cta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		align-self: stretch;
		height: 36px;
		padding: 0 12px;
		border: 1px solid #ffffff;
		background: var(--cell-dark);
		color: #ffffff;
		font-size: var(--fs-small);
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
		white-space: nowrap;
	}

	.cta:hover {
		background: #ffffff;
		color: var(--cell-dark);
	}

	.systems {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.systems li {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 3px 0;
		font-size: 0.875rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.key {
		width: 9px;
		height: 9px;
		flex: none;
		background: var(--signal);
	}

	.metrics {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1px;
		margin: 0;
		background: var(--rule);
		border-bottom: 1px solid var(--rule);
	}

	.metric {
		margin: 0;
		padding: 20px;
		background: var(--surface);
	}

	.metric dt {
		font-size: 1rem;
		font-weight: 450;
	}

	.value {
		margin: 6px 0 0;
		font-size: 1.75rem;
		font-weight: 600;
		line-height: 1.1;
	}

	.detail {
		margin: 6px 0 0;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--ink-3);
	}

	@media (min-width: 980px) {
		.grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			grid-template-rows: repeat(2, minmax(320px, calc((100svh - var(--topbar-h)) / 2)));
		}

		.name-cell {
			grid-column: 1 / 3;
			grid-row: 1;
		}

		.dither-cell:not(.is-static) {
			grid-column: 3 / 5;
			grid-row: 1;
			aspect-ratio: auto;
		}

		.dither-cell.is-static {
			display: block;
			grid-column: 1 / 3;
			grid-row: 2;
		}

		.dark-cell {
			grid-column: 3 / 4;
			grid-row: 2;
		}

		.accent-cell {
			grid-column: 4 / 5;
			grid-row: 2;
		}

		.monument {
			font-size: clamp(4.2rem, 12.08vw, 12.5rem);
		}

		.metrics {
			grid-template-columns: repeat(4, 1fr);
		}
	}

	@media (min-width: 640px) and (max-width: 979px) {
		.metrics {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (resolution >= 1.5dppx) {
		/* Titik dither 1px CSS (= 2px perangkat) agar sama halusnya dengan referensi */
		.dither-cell.is-static,
		.under {
			background-image: url("data:image/svg+xml;charset=utf-8,<svg xmlns='http://www.w3.org/2000/svg' width='2' height='2'><rect width='2' height='2' fill='%23ffffff'/><rect width='1' height='1' fill='%230f172a'/><rect x='1' y='1' width='1' height='1' fill='%230f172a'/></svg>");
			background-size: 2px 2px;
		}
	}
</style>
