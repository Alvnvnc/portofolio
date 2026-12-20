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

	type FocusRect = { x: number; y: number; w: number; h: number };
	type FocusTarget = { element: HTMLElement; rect: FocusRect } | null;

	/**
	 * `data-backdrop-focus="grid"` adalah target konstan untuk home: seluruh
	 * viewport dipakai pada setiap posisi scroll, sehingga objek tetap berada
	 * di sumbu tengah dan komposisinya tidak berubah per section. Halaman lain
	 * memakai target yang terlihat, dengan `.window` sebagai fallback.
	 * Koordinat tetap koordinat viewport karena kanvasnya fixed.
	 */
	function findFocus(): FocusTarget {
		if (typeof document === 'undefined') return null;
		// Home mempunyai SATU komposisi latar yang konstan. Jangan berpindah ke
		// panel pinned atau jendela lain saat scroll: itu membuat background
		// terasa berubah dari full grid menjadi half grid.
		const grid = document.querySelector<HTMLElement>('[data-backdrop-focus="grid"]');
		if (grid) {
			return {
				element: grid,
				rect: { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight }
			};
		}
		let preferred: FocusTarget = null;
		let fallback: FocusTarget = null;
		let preferredArea = -1;
		let fallbackArea = -1;
		for (const element of document.querySelectorAll<HTMLElement>('[data-backdrop-focus], .window')) {
			const r = element.getBoundingClientRect();
			if (r.width < 20 || r.height < 20 || r.bottom <= 0 || r.top >= window.innerHeight) continue;
			const visibleW = Math.max(0, Math.min(r.right, window.innerWidth) - Math.max(r.left, 0));
			const visibleH = Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0));
			const area = visibleW * visibleH;
			// `grid` berarti satu komposisi untuk seluruh viewport/grid, bukan
			// objek yang dikurung di dalam satu sel kanan.
			const rect = element.getAttribute('data-backdrop-focus') === 'grid'
				? { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight }
				: { x: r.left, y: r.top, w: r.width, h: r.height };
			const target = { element, rect };
			if (element.hasAttribute('data-backdrop-focus')) {
				if (area > preferredArea) {
					preferred = target;
					preferredArea = area;
				}
			} else if (area > fallbackArea) {
				fallback = target;
				fallbackArea = area;
			}
		}
		return preferred ?? fallback;
	}

	function readFocus(): FocusRect | null {
		return findFocus()?.rect ?? null;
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

			// Hanya berpindah saat target fokus berganti (atau resize). Jangan
			// membangun ulang framebuffer pada setiap pixel scroll.
			let lastElement: HTMLElement | null = null;
			const sync = (force = false) => {
				const target = findFocus();
				if (!force && target?.element === lastElement) return;
				lastElement = target?.element ?? null;
				engine?.setFocus(target?.rect ?? null);
			};
			const onScroll = () => sync();
			const onResize = () => sync(true);
			sync(true);
			window.addEventListener('scroll', onScroll, { passive: true });
			window.addEventListener('resize', onResize, { passive: true });
			const t = window.setTimeout(() => sync(true), 400);
			cleanupSync = () => {
				window.removeEventListener('scroll', onScroll);
				window.removeEventListener('resize', onResize);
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
		const nextMode = mode;
		engine?.setMode(nextMode);
		// Saat route berubah, target grid home dapat hilang; hitung ulang fokus
		// untuk halaman tujuan tanpa menunggu scroll berikutnya.
		engine?.setFocus(readFocus());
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
