<script lang="ts">
	/**
	 * Latar 3D seluruh viewport, terukur dari aspensearch.com: satu kanvas
	 * `position: fixed; inset: 0; z-index: -1` di belakang seluruh dokumen.
	 *
	 * Sel-sel grid di atasnya sengaja dibiarkan TRANSPARAN supaya 3D ini tembus
	 * lewat celah antar sel dan makin terlihat saat halaman di-scroll. Ini yang
	 * membuat kesan "3D di belakang konten", bukan 3D sebagai sel grid.
	 */
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import type { TopologyEngine, TopologyMode } from '$lib/webgl/topology-engine';

	let { mode = 'arch' }: { mode?: TopologyMode } = $props();

	let hostEl: HTMLElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let engine: TopologyEngine | null = null;
	let ready = $state(false);

	onMount(() => {
		if (!browser || !canvasEl || !hostEl) return;

		let cancelled = false;
		import('$lib/webgl/topology-engine').then(({ createTopologyEngine }) => {
			if (cancelled || !canvasEl || !hostEl) return;
			engine = createTopologyEngine({ canvas: canvasEl, container: hostEl, mode });
			ready = !!engine;
		});

		return () => {
			cancelled = true;
			engine?.destroy();
			engine = null;
		};
	});

	$effect(() => {
		engine?.setMode(mode);
	});
</script>

<div class="backdrop" aria-hidden="true">
	<div class="backdrop__field" bind:this={hostEl}>
		<canvas bind:this={canvasEl} class:ready></canvas>
	</div>
	{#if !ready}
		<div class="backdrop__fallback dithered"></div>
	{/if}
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: -1;
		background: var(--paper-2);
		pointer-events: none;
	}

	.backdrop__field {
		position: absolute;
		inset: 0;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 320ms ease;
	}

	canvas.ready {
		opacity: 1;
	}

	.backdrop__fallback {
		position: absolute;
		inset: 0;
	}
</style>
