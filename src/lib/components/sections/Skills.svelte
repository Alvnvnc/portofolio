<script lang="ts">
	import { skillGroups } from '$lib/data/portfolio';
	import SectionHead from '$lib/components/ui/SectionHead.svelte';
	import { reveal } from '$lib/utils/motion';
</script>

<section id="skills" class="section section--alt">
	<div class="sheet">
		<SectionHead
			index="04"
			label="Technical Stack"
			short="Skills"
			title="Tools grouped by production usage"
			note="No subjective progress bars—every technology below maps directly to shipped client portals, research telemetry, or verified release pipelines."
		/>

		<div class="groups">
			{#each skillGroups as group (group.id)}
				<div class="panel group" use:reveal={40} data-reveal>
					<h3 class="gtitle">{group.title}</h3>
					<p class="gnote">{group.note}</p>
					<ul class="items">
						{#each group.items as item (item)}
							<li class="mono">{item}</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.groups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 18px;
		margin-top: 28px;
	}

	.group {
		padding: 20px;
	}

	.gtitle {
		font-size: 1.0625rem;
		font-weight: 680;
		color: var(--accent);
	}

	.gnote {
		margin-top: 6px;
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--ink-2);
	}

	.items {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		margin-top: 14px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}

	.items li {
		padding: 4px 9px;
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		font-size: var(--fs-small);
		color: var(--ink);
	}
</style>
