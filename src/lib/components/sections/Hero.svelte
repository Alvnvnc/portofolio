<script lang="ts">
	import { audienceLenses, personalInfo, proofMetrics } from '$lib/data/portfolio';
	import type { AudienceLens } from '$lib/types';
	import Action from '$lib/components/ui/Action.svelte';
	import HeroTopology3D from '$lib/components/sections/HeroTopology3D.svelte';

	let {
		lens = 'all',
		onSelectLens
	}: {
		lens?: AudienceLens;
		onSelectLens?: (next: AudienceLens) => void;
	} = $props();

	const currentLens = $derived(audienceLenses.find((l) => l.id === lens) ?? audienceLenses[0]);
</script>

<section id="hero" class="hero">
	<div class="sheet">
		<div class="top-meta">
			<span class="badge badge--ok">
				<span class="pulse" aria-hidden="true"></span>
				{personalInfo.availability}
			</span>

			<div class="lens-bar" role="group" aria-label="Role focus lens">
				<span class="mono lens-lbl">Lens:</span>
				{#each audienceLenses as item (item.id)}
					<button
						type="button"
						class="lens-pill mono"
						class:active={lens === item.id}
						aria-pressed={lens === item.id}
						onclick={() => onSelectLens?.(item.id)}
					>
						{item.label}
					</button>
				{/each}
			</div>
		</div>

		<div class="hero-grid">
			<div class="copy-col">
				<p class="kicker role-kicker">{currentLens.kicker}</p>
				<h1 class="display name">{personalInfo.fullName}</h1>
				<p class="headline">{currentLens.headline}</p>
				<p class="lead summary">{currentLens.summary}</p>

				<dl class="quick-facts">
					<div>
						<dt class="mono">Education</dt>
						<dd>B.Sc. Informatics, ITS (Aug 2026) · GPA 3.34 (Thesis A)</dd>
					</div>
					<div>
						<dt class="mono">Base / Origin</dt>
						<dd>{personalInfo.location} · Origin: {personalInfo.origin}</dd>
					</div>
					<div>
						<dt class="mono">Core Stack</dt>
						<dd>Go · TypeScript / Next.js · PostgreSQL · Docker · Kubernetes</dd>
					</div>
				</dl>

				<div class="cta-row">
					<Action href="#work" variant="primary">Read case studies</Action>
					<Action href="/resume" variant="secondary">CV / Resume</Action>
					<a class="ext-link mono" href={personalInfo.github} target="_blank" rel="noopener noreferrer">
						GitHub ↗
					</a>
					<a class="ext-link mono" href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">
						LinkedIn ↗
					</a>
				</div>
			</div>

			<div class="visual-col">
				<HeroTopology3D {lens} />
			</div>
		</div>

		<dl class="proof-strip" aria-label="Verified production metrics">
			{#each proofMetrics as metric (metric.label)}
				<div class="proof-cell">
					<dt class="mono proof-val">{metric.value}</dt>
					<dd class="proof-lbl">{metric.label}</dd>
					<dd class="proof-det mono">{metric.detail}</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>

<style>
	.hero {
		padding-top: calc(var(--topbar-h) + clamp(24px, 4vh, 42px));
		padding-bottom: clamp(40px, 5vh, 64px);
	}

	.top-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 18px;
		border-bottom: 1px solid var(--line);
	}

	.pulse {
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background: var(--ok-ink);
	}

	.lens-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.lens-lbl {
		font-size: 0.75rem;
		color: var(--ink-3);
		margin-right: 2px;
	}

	.lens-pill {
		padding: 4px 10px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--ink-2);
		font-size: 0.75rem;
		cursor: pointer;
		transition:
			border-color 120ms ease,
			background-color 120ms ease,
			color 120ms ease;
	}

	.lens-pill:hover {
		border-color: var(--line-ui);
		color: var(--ink);
	}

	.lens-pill.active {
		background: var(--accent-soft);
		color: var(--accent-soft-ink);
		border-color: var(--accent);
		font-weight: 600;
	}

	.hero-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 28px;
		margin-top: clamp(24px, 4vh, 40px);
		align-items: start;
	}

	.role-kicker {
		color: var(--accent);
	}

	.name {
		margin-top: 10px;
		font-size: clamp(2.1rem, 4.6vw, 3.35rem);
		color: var(--ink);
	}

	.headline {
		margin-top: 10px;
		font-size: clamp(1.15rem, 1.8vw, 1.45rem);
		font-weight: 560;
		line-height: 1.32;
		color: var(--accent);
		max-width: 44ch;
	}

	.summary {
		margin-top: 14px;
	}

	.quick-facts {
		margin-top: 22px;
		border-top: 1px solid var(--line);
	}

	.quick-facts > div {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 4px;
		padding: 9px 0;
		border-bottom: 1px solid var(--line);
	}

	.quick-facts dt {
		font-size: 0.75rem;
		color: var(--ink-3);
	}

	.quick-facts dd {
		font-size: 0.9rem;
		color: var(--ink);
		font-weight: 480;
	}

	.cta-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 16px;
		margin-top: 24px;
	}

	.ext-link {
		font-size: 0.8125rem;
		color: var(--signal);
		text-decoration: underline;
		text-underline-offset: 3px;
		padding: 4px 2px;
	}

	.ext-link:hover {
		color: var(--accent);
	}

	.proof-strip {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 1px;
		margin-top: clamp(32px, 5vh, 48px);
		background: var(--line);
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
		overflow: hidden;
	}

	.proof-cell {
		background: var(--surface);
		padding: 16px 18px;
	}

	.proof-val {
		font-size: 1.45rem;
		font-weight: 680;
		color: var(--ink);
		line-height: 1.15;
	}

	.proof-lbl {
		margin-top: 4px;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--accent);
	}

	.proof-det {
		margin-top: 3px;
		font-size: 0.75rem;
		color: var(--ink-3);
	}

	@media (min-width: 640px) {
		.quick-facts > div {
			grid-template-columns: 128px minmax(0, 1fr);
			gap: 16px;
			align-items: baseline;
		}
	}

	@media (min-width: 980px) {
		.hero-grid {
			grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
			gap: 36px;
		}
	}
</style>
