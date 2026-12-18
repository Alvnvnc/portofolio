<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		index,
		label,
		title,
		note,
		class: className = ''
	}: {
		index: string;
		label: string;
		title: string;
		note?: string;
		class?: string;
	} = $props();
</script>

<header class={cn('sec-head', className)}>
	<p class="kicker meta">
		<span class="num mono">{index}</span>
		<span class="sep" aria-hidden="true">/</span>
		<span>{label}</span>
	</p>
	<h2 class="title display">{title}</h2>
	{#if note}
		<p class="lead note">{note}</p>
	{/if}
</header>

<style>
	.sec-head {
		max-width: 68ch;
	}

	.meta {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--ink-3);
	}

	.num {
		color: var(--accent);
		font-weight: 600;
	}

	.sep {
		color: var(--line-ui);
	}

	.title {
		margin-top: 10px;
		font-size: clamp(1.75rem, 3.2vw, 2.55rem);
		color: var(--ink);
	}

	.note {
		margin-top: 12px;
	}
</style>
