<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		index,
		label,
		title,
		short,
		note,
		class: className = ''
	}: {
		index: string;
		label: string;
		title: string;
		/** Kata pendek untuk judul raksasa; `title` lalu menjadi kalimat pengantar. */
		short?: string;
		note?: string;
		class?: string;
	} = $props();
</script>

<header class={cn('sec-head', className)}>
	<div class="sec-grid">
		<div class="sec-cell sec-main">
			<p class="kicker meta">
				<span class="num mono">{index}</span>
				<span class="sep" aria-hidden="true">/</span>
				<span>{label}</span>
			</p>
			<h2 class="title monument">{short ?? title}</h2>
			{#if short}
				<p class="lead sec-lead">{title}</p>
			{/if}
			{#if note}
				<p class="note">{note}</p>
			{/if}
		</div>
		<div class="sec-cell sec-dither dithered" aria-hidden="true"></div>
	</div>
</header>

<style>
	/*
	 * Baris judul gaya referensi: sel putih berisi judul raksasa (cap ~105px pada 1440)
	 * dan sel dither di sebelahnya, dipisah garis 1px selebar halaman.
	 */
	.sec-head {
		margin-inline: -20px;
	}

	.sec-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1px;
		background: var(--rule);
		border-bottom: 1px solid var(--rule);
	}

	.sec-cell {
		min-width: 0;
		background-color: var(--surface);
	}

	.sec-main {
		padding: 20px;
	}

	.sec-dither {
		min-height: 140px;
	}

	.meta {
		margin: 0;
		color: var(--ink);
	}

	.num,
	.sep {
		color: var(--ink-3);
	}

	.title {
		margin: 20px 0 0;
		font-size: clamp(3.5rem, 20vw, 10.3vw);
		line-height: 0.88;
		color: var(--ink);
	}

	.sec-lead {
		margin-top: 18px;
		max-width: 46ch;
	}

	.note {
		margin: 10px 0 0;
		max-width: 62ch;
		font-size: 1rem;
		line-height: 1.5;
		color: var(--ink-3);
	}

	@media (min-width: 980px) {
		.sec-grid {
			grid-template-columns: 1fr 1fr;
		}

		.sec-dither {
			min-height: 100%;
		}
	}
</style>
