<script lang="ts">
	import SectionHead from '$lib/components/ui/SectionHead.svelte';
	import Action from '$lib/components/ui/Action.svelte';
	import {
		aiVerificationLoop,
		auditFindings,
		engineeringContracts,
		verificationStages
	} from '$lib/data/portfolio';
	import type { AuditFinding } from '$lib/types';

	let severityFilter = $state<'ALL' | AuditFinding['severity']>('ALL');

	const filteredFindings = $derived(
		severityFilter === 'ALL'
			? auditFindings
			: auditFindings.filter((f) => f.severity === severityFilter)
	);

	const severityCounts = $derived({
		ALL: auditFindings.length,
		P0: auditFindings.filter((f) => f.severity === 'P0').length,
		OPS: auditFindings.filter((f) => f.severity === 'OPS').length,
		BUG: auditFindings.filter((f) => f.severity === 'BUG').length
	});

	const renderPasses = [
		{
			pass: 'Pass 01',
			target: 'Scene FBO (half/full viewport)',
			detail:
				'Orthographic 3D procedural graph per lens (Multi-Tenant Auth/Billing for Product, POME Protocol Funnel for IoT, CI/CD & K8s Mesh for DevOps). Soft-lit node luminance replaces specular glare.'
		},
		{
			pass: 'Pass 02',
			target: 'Ping-Pong Trail FBO (128 × 128)',
			detail:
				'Two RGBA render targets swap every frame with exponent decay (0.945), accumulating cursor kinetic streaks cleanly in normalized UV space without heavy particle buffers.'
		},
		{
			pass: 'Pass 03',
			target: 'Screen Composite (8 × 8 Ordered Bayer Dither)',
			detail:
				'Samples Scene + Trail luminance, adds quantized pointer energy, thresholds against an 8 × 8 Bayer matrix, and outputs crisp paper (#F7F7F5) and blueprint-navy (#1E3A5F) / cobalt (#002FA7) pixels. Falls back to static SVG under reduced motion or no WebGL2.'
		}
	];

	const SITE = 'https://alvnvnc.site';
</script>

<svelte:head>
	<title>Engineering Standards & Audit Log — Alvin Vincent</title>
	<meta
		name="description"
		content="Documented CLAUDE.md engineering contracts, 4-stage CI/CD verification gates, real P0/OPS audit findings, AI-assisted verification discipline, and WebGL2 Bayer topology notes."
	/>
	<link rel="canonical" href={`${SITE}/engineering`} />
</svelte:head>

<section class="page-head">
	<div class="sheet">
		<a class="back mono" href="/">← back to portfolio</a>
		<SectionHead
			index="02"
			label="Engineering Discipline"
			short="Engineering"
			title="How changes stay verifiable in production"
			note="Non-negotiable repo contracts, CI gates, real incident findings with fixes, and the AI verification loop that prevents silent regressions."
		/>
	</div>
</section>

<section class="section section--alt">
	<div class="sheet">
		<h2 class="kicker sec-kicker">01 · Core engineering contracts (CLAUDE.md patterns)</h2>
		<div class="contract-grid mt-6">
			{#each engineeringContracts as rule (rule.id)}
				<article class="panel rule-card">
					<span class="mono rule-id">{rule.id}</span>
					<h3 class="rule-title">{rule.title}</h3>
					<p class="rule-body">{rule.rule}</p>
					<p class="rule-why"><span class="mono why-lbl">Why:</span> {rule.why}</p>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="sheet">
		<h2 class="kicker sec-kicker">02 · 4-Stage CI/CD verification pipeline</h2>
		<div class="stage-grid mt-6">
			{#each verificationStages as st (st.stage)}
				<article class="panel stage-card">
					<div class="stage-top">
						<span class="badge badge--navy">{st.stage}</span>
						<span class="mono gate-lbl">{st.gate}</span>
					</div>
					<h3 class="stage-title">{st.title}</h3>
					<ul class="stage-checks">
						{#each st.checks as check (check)}
							<li class="mono">{check}</li>
						{/each}
					</ul>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section section--alt" id="audits">
	<div class="sheet">
		<div class="audits-top">
			<div>
				<h2 class="kicker sec-kicker">03 · Production audit & incident log</h2>
				<p class="lead mt-3">
					Observed bugs and security findings from codebase audits, each paired with its runtime
					guard or CI prevention check.
				</p>
			</div>

			<div class="filter-bar" role="group" aria-label="Filter findings by severity">
				{#each ['ALL', 'P0', 'OPS', 'BUG'] as const as level (level)}
					<button
						type="button"
						class="pill mono"
						class:active={severityFilter === level}
						aria-pressed={severityFilter === level}
						onclick={() => (severityFilter = level)}
					>
						{level} ({severityCounts[level]})
					</button>
				{/each}
			</div>
		</div>

		<div class="findings-list mt-6">
			{#each filteredFindings as finding (finding.id)}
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
						<span class="mono finding-sys">{finding.system}</span>
						<span class="mono finding-date">{finding.date}</span>
					</div>

					<h3 class="finding-title">{finding.title}</h3>

					<dl class="finding-dl">
						<div>
							<dt class="mono">Evidence</dt>
							<dd>{finding.evidence}</dd>
						</div>
						<div>
							<dt class="mono">Initial state</dt>
							<dd>{finding.initialState}</dd>
						</div>
						<div>
							<dt class="mono">Risk</dt>
							<dd>{finding.risk}</dd>
						</div>
						<div>
							<dt class="mono">Fix & Guard</dt>
							<dd>{finding.fixAndGuard}</dd>
						</div>
					</dl>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="sheet two-col">
		<div class="panel info-panel">
			<h2 class="kicker sec-kicker">04 · AI-assisted verification loop</h2>
			<p class="body-copy mt-3">
				AI acceleration without verification produces silent drift. Every assisted change follows
				five explicit gates:
			</p>
			<ol class="loop-list mt-5">
				{#each aiVerificationLoop as item (item.step)}
					<li>
						<span class="mono step-num">{item.step}</span>
						<div>
							<strong class="step-label">{item.title}</strong>
							<p class="step-desc">{item.detail}</p>
						</div>
					</li>
				{/each}
			</ol>
		</div>

		<div class="panel info-panel">
			<h2 class="kicker sec-kicker">05 · Portfolio 3D WebGL2 Bayer pipeline</h2>
			<p class="body-copy mt-3">
				Built specifically for the homepage hero instead of heavy `.glb` asset packs so 3D serves as
				domain telemetry without sacrificing Core Web Vitals:
			</p>
			<ul class="pass-list mt-5">
				{#each renderPasses as item (item.pass)}
					<li>
						<div class="pass-head">
							<span class="mono pass-num">{item.pass}</span>
							<span class="mono pass-target">{item.target}</span>
						</div>
						<p class="pass-detail">{item.detail}</p>
					</li>
				{/each}
			</ul>
			<div class="mt-6 flex flex-wrap gap-3">
				<Action href="/work" variant="primary">Explore 8 case studies</Action>
				<Action href="/resume" variant="secondary">Inspect Resume / CV</Action>
			</div>
		</div>
	</div>
</section>

<style>
	.page-head {
		padding-top: calc(var(--topbar-h) + clamp(28px, 5vh, 48px));
		padding-bottom: clamp(28px, 4vh, 44px);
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

	.sec-kicker {
		color: var(--accent);
	}

	.contract-grid {
		display: grid;
		gap: 16px;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	}

	.rule-card {
		padding: 20px 22px;
	}

	.rule-id {
		font-size: var(--fs-meta);
		color: var(--signal);
		font-weight: 600;
	}

	.rule-title {
		margin-top: 6px;
		font-size: 1.08rem;
		font-weight: 650;
		color: var(--ink);
	}

	.rule-body {
		margin-top: 8px;
		font-size: 0.92rem;
		color: var(--ink-2);
		line-height: 1.56;
	}

	.rule-why {
		margin-top: 12px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
		font-size: 0.86rem;
		color: var(--ink-3);
	}

	.why-lbl {
		color: var(--ink);
		font-weight: 600;
	}

	.stage-grid {
		display: grid;
		gap: 16px;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
	}

	.stage-card {
		padding: 20px;
	}

	.stage-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
	}

	.gate-lbl {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.stage-title {
		margin-top: 12px;
		font-size: 1.05rem;
		font-weight: 650;
		color: var(--ink);
	}

	.stage-checks {
		margin-top: 12px;
		padding-left: 16px;
		display: grid;
		gap: 6px;
		font-size: var(--fs-small);
		color: var(--ink-2);
	}

	.audits-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-end;
		gap: 16px;
	}

	.filter-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.pill {
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--ink-2);
		border-radius: var(--radius-sm);
		padding: 6px 11px;
		font-size: var(--fs-meta);
		cursor: pointer;
		transition: border-color 120ms ease, background-color 120ms ease, color 120ms ease;
	}

	.pill:hover {
		border-color: var(--accent);
	}

	.pill.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #ffffff;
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
	.finding-sys,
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
		font-size: 0.89rem;
		color: var(--ink-2);
		line-height: 1.5;
	}

	.two-col {
		display: grid;
		gap: 20px;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	}

	.info-panel {
		padding: 24px;
	}

	.loop-list,
	.pass-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 14px;
	}

	.loop-list li {
		display: grid;
		grid-template-columns: 36px 1fr;
		gap: 10px;
		align-items: start;
		padding-top: 12px;
		border-top: 1px solid var(--line);
	}

	.step-num {
		font-size: 0.76rem;
		font-weight: 650;
		color: var(--signal);
		padding-top: 2px;
	}

	.step-label {
		display: block;
		color: var(--ink);
		font-size: 0.96rem;
	}

	.step-desc {
		margin-top: 4px;
		font-size: 0.88rem;
		color: var(--ink-2);
		line-height: 1.5;
	}

	.pass-list li {
		padding-top: 12px;
		border-top: 1px solid var(--line);
	}

	.pass-head {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: baseline;
	}

	.pass-num {
		font-size: 0.76rem;
		font-weight: 650;
		color: var(--signal);
	}

	.pass-target {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--ink);
	}

	.pass-detail {
		margin-top: 6px;
		font-size: 0.89rem;
		color: var(--ink-2);
		line-height: 1.52;
	}
</style>
