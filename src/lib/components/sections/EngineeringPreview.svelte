<script lang="ts">
	import { auditFindings } from '$lib/data/portfolio';
	import SectionHead from '$lib/components/ui/SectionHead.svelte';
	import Action from '$lib/components/ui/Action.svelte';
	import { reveal } from '$lib/utils/motion';

	const featured = auditFindings.slice(0, 3);
</script>

<section id="engineering" class="section section--alt">
	<div class="sheet">
		<div class="head-row">
			<SectionHead
				index="02"
				label="Engineering & Audit"
				short="Engineering"
				title="How I verify releases before production"
				note="Mocked unit tests routinely pass across authorization gaps and SQL schema drift. These three production-bound findings were caught and locked into CI."
			/>
			<Action href="/engineering" variant="secondary">Full engineering log →</Action>
		</div>

		<div class="grid">
			{#each featured as item (item.id)}
				<article class="panel card" use:reveal={40} data-reveal>
					<div class="card-top">
						<span
							class="badge"
							class:badge--p0={item.severity === 'P0'}
							class:badge--warn={item.severity === 'OPS'}
							class:badge--navy={item.severity === 'BUG'}
						>
							{item.severity}
						</span>
						<span class="mono sys">{item.system} · {item.date}</span>
					</div>

					<h3 class="title">{item.title}</h3>
					<p class="mono ev">{item.evidence}</p>

					<dl class="rows">
						<div>
							<dt class="mono">Initial state</dt>
							<dd>{item.initialState}</dd>
						</div>
						<div>
							<dt class="mono">Risk</dt>
							<dd>{item.risk}</dd>
						</div>
						<div>
							<dt class="mono">Permanent guard</dt>
							<dd>{item.fixAndGuard}</dd>
						</div>
					</dl>
				</article>
			{/each}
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

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
		gap: 18px;
		margin-top: 28px;
	}

	.card {
		padding: 20px;
		display: flex;
		flex-direction: column;
	}

	.card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.sys {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.title {
		margin-top: 12px;
		font-size: 1.125rem;
		font-weight: 680;
		line-height: 1.3;
		color: var(--ink);
	}

	.ev {
		margin-top: 4px;
		font-size: var(--fs-small);
		color: var(--accent);
	}

	.rows {
		margin-top: 14px;
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding-top: 12px;
		border-top: 1px solid var(--line);
	}

	.rows dt {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.rows dd {
		margin-top: 2px;
		font-size: 0.875rem;
		line-height: 1.55;
		color: var(--ink-2);
	}
</style>
