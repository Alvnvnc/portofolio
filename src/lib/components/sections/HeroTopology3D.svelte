<script lang="ts">
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import type { AudienceLens } from '$lib/types';
	import type { TopologyEngine, TopologyMode } from '$lib/webgl/topology-engine';

	let { lens = 'all' }: { lens?: AudienceLens } = $props();

	let containerEl: HTMLElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let renderState = $state<'loading' | 'webgl' | 'fallback'>('loading');

	const modeMeta: Record<TopologyMode, { code: string; label: string; legend: string }> = {
		arch: {
			code: '01',
			label: 'Clean architecture',
			legend: 'MIS Dolphin: three invariant layers around a Go core'
		},
		telemetry: {
			code: '02',
			label: 'Telemetry pipeline',
			legend: 'POME: five protocols into one Go ingest service'
		},
		k8s: {
			code: '03',
			label: 'Distroless rollout',
			legend: 'Kubernetes: non-root images under 50 MB, atomic rollout'
		},
		spine: {
			code: '04',
			label: 'Layered spine',
			legend: 'A shifting stack of solid structural layers'
		}
	};

	// Lens audiens menentukan topologi yang digambar.
	const mode = $derived<TopologyMode>(
		lens === 'iot' ? 'telemetry' : lens === 'devops' ? 'k8s' : 'arch'
	);

	let setModeFn: ((next: TopologyMode) => void) | null = null;

	$effect(() => {
		// `mode` dibaca selalu, supaya efek ini bergantung padanya walau mesin belum siap.
		const next = mode;
		setModeFn?.(next);
	});

	onMount(() => {
		if (!browser || !containerEl || !canvasEl) return;

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			renderState = 'fallback';
			return;
		}

		let destroyed = false;
		let engine: TopologyEngine | null = null;

		(async () => {
			try {
				// Mesin dimuat malas: teks hero tampil lebih dulu, kanvas menyusul.
				const { createTopologyEngine } = await import('$lib/webgl/topology-engine');
				if (destroyed || !canvasEl || !containerEl) return;
				engine = createTopologyEngine({ canvas: canvasEl, container: containerEl, mode });
				if (!engine) {
					renderState = 'fallback';
					return;
				}
				setModeFn = (next) => engine?.setMode(next);
				engine.setMode(mode);
				renderState = 'webgl';
			} catch {
				renderState = 'fallback';
			}
		})();

		return () => {
			destroyed = true;
			engine?.destroy();
			engine = null;
			setModeFn = null;
		};
	});
</script>

<figure class="topology" bind:this={containerEl}>
	<canvas
		bind:this={canvasEl}
		class:hidden={renderState === 'fallback'}
		aria-label="Ordered-dither drawing of a system topology. {modeMeta[mode].legend}"
	></canvas>

	{#if renderState === 'fallback'}
		<svg viewBox="0 0 400 280" class="fallback" role="img" aria-label={modeMeta[mode].legend}>
			<circle cx="200" cy="140" r="96" fill="#ffffff" stroke="#0f172a" stroke-width="2" />
			<circle cx="200" cy="140" r="60" fill="none" stroke="#0f172a" stroke-width="1.5" />
			<rect x="170" y="110" width="60" height="60" fill="#ffffff" stroke="#0f172a" stroke-width="2" />
		</svg>
	{/if}

	<figcaption class="caption mono">
		<span class="key" aria-hidden="true"></span>
		{modeMeta[mode].code}
		{modeMeta[mode].label}
	</figcaption>
</figure>

<style>
	.topology {
		position: relative;
		margin: 0;
		width: 100%;
		height: 100%;
		min-height: 240px;
		overflow: hidden;
		background: transparent;
	}

	canvas,
	.fallback {
		display: block;
		width: 100%;
		height: 100%;
	}

	canvas {
		cursor: crosshair;
	}

	.hidden {
		display: none;
	}

	.caption {
		position: absolute;
		left: 0;
		bottom: 0;
		margin: 0;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 7px 12px;
		background: #ffffff;
		border-top: 1px solid var(--rule);
		border-right: 1px solid var(--rule);
		font-size: var(--fs-small);
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		white-space: nowrap;
		pointer-events: none;
	}

	.key {
		width: 9px;
		height: 9px;
		background: var(--signal);
	}
</style>
