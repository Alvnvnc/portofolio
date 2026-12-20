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
	let cleanupSync: (() => void) | null = null;

	/**
	 * Kotak jendela 3D pertama di halaman (sel transparan), dalam koordinat
	 * viewport. Mesin memakai ini supaya bentuk duduk DI DALAM jendela, bukan
	 * di tengah layar — tanpa ini hanya potongan bentuk yang terlihat.
	 */
	function readFocus() {
		if (typeof document === 'undefined') return null;
		const win = document.querySelector('.window');
		if (!win) return null;
		const r = win.getBoundingClientRect();
		if (r.width < 20 || r.height < 20) return null;
		return { x: r.left, y: r.top, w: r.width, h: r.height };
	}

	onMount(() => {
		if (!browser || !canvasEl || !hostEl) return;

		let cancelled = false;
		import('$lib/webgl/topology-engine').then(({ createTopologyEngine }) => {
			if (cancelled || !canvasEl || !hostEl) return;
			engine = createTopologyEngine({
				canvas: canvasEl,
				container: hostEl,
				mode,
				focus: readFocus()
			});
			ready = !!engine;
			// Jendela bergerak saat resize / konten memuat: ikuti.
			const sync = () => engine?.setFocus(readFocus());
			window.addEventListener('resize', sync, { passive: true });
			const t = window.setTimeout(sync, 400);
			cleanupSync = () => {
				window.removeEventListener('resize', sync);
				window.clearTimeout(t);
			};
		});

		return () => {
			cancelled = true;
			cleanupSync?.();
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
