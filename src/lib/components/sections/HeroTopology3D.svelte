<script lang="ts">
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import type { AudienceLens } from '$lib/types';
	import type { TopologyEngine, TopologyMode } from '$lib/webgl/topology-engine';

	let { lens = 'all' }: { lens?: AudienceLens } = $props();

	let mode = $state<TopologyMode>('arch');
	let userPinnedMode = $state(false);
	let containerEl: HTMLDivElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let renderState = $state<'loading' | 'webgl' | 'fallback'>('loading');

	const modeMeta: Record<
		TopologyMode,
		{ code: string; label: string; spec: string; legend: string }
	> = {
		arch: {
			code: '01',
			label: 'Clean Arch',
			spec: 'delivery -> usecase -> repository',
			legend: 'MIS Dolphin · 3 concentric invariant layers + Go core'
		},
		telemetry: {
			code: '02',
			label: 'Telemetry',
			spec: '5 protocols -> Go ingest -> PG + Influx',
			legend: 'POME · HTTP, WS, CoAP, MQTT, binary FCP (377k+ runs)'
		},
		k8s: {
			code: '03',
			label: 'Distroless K8s',
			spec: 'api 49.7MB · worker 26.4MB · seeder 26.2MB',
			legend: 'Non-root binaries + atomic strategic patch rollout'
		}
	};

	$effect(() => {
		if (userPinnedMode) return;
		if (lens === 'iot') mode = 'telemetry';
		else if (lens === 'devops') mode = 'k8s';
		else mode = 'arch';
	});

	function selectMode(next: TopologyMode) {
		userPinnedMode = true;
		mode = next;
	}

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

<figure class="viewport-card">
	<div class="bar">
		<span class="kicker title-tag">
			<span class="dot" class:live={renderState === 'webgl'}></span>
			{renderState === 'fallback' ? 'SVG Blueprint' : 'WebGL2 · Bayer 8×8'}
		</span>

		<div class="tabs" role="tablist" aria-label="3D architecture topology">
			{#each ['arch', 'telemetry', 'k8s'] as TopologyMode[] as item (item)}
				<button
					type="button"
					role="tab"
					aria-selected={mode === item}
					class="tab mono"
					class:active={mode === item}
					onclick={() => selectMode(item)}
				>
					{modeMeta[item].code} {modeMeta[item].label}
				</button>
			{/each}
		</div>
	</div>

	<div class="stage" bind:this={containerEl}>
		<canvas
			bind:this={canvasEl}
			class:hidden={renderState === 'fallback'}
			aria-label="Interactive 3D blueprint topology rendered with WebGL2 and ordered Bayer halftone"
		></canvas>

		{#if renderState === 'fallback'}
			<svg viewBox="0 0 400 280" class="fallback-svg" role="img" aria-label={modeMeta[mode].legend}>
				<defs>
					<pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
						<path d="M 24 0 L 0 0 0 24" fill="none" stroke="#cbd5e1" stroke-width="0.7" />
					</pattern>
				</defs>
				<rect width="400" height="280" fill="url(#bp-grid)" />
				<circle cx="200" cy="140" r="96" fill="none" stroke="#1e3a5f" stroke-width="2" />
				<circle cx="200" cy="140" r="64" fill="none" stroke="#1e3a5f" stroke-width="1.5" stroke-dasharray="6 4" />
				<rect x="166" y="106" width="68" height="68" rx="8" fill="#e8eef5" stroke="#0f172a" stroke-width="2" />
				<text x="200" y="144" text-anchor="middle" class="mono" fill="#0f172a" font-size="12">GO CORE</text>
			</svg>
		{/if}

		<p class="hud-spec mono">{modeMeta[mode].spec}</p>
	</div>

	<figcaption class="foot mono">
		<span>{modeMeta[mode].legend}</span>
		<span class="hint">{renderState === 'webgl' ? 'move pointer · 3-pass FBO' : 'reduced motion'}</span>
	</figcaption>
</figure>

<style>
	.viewport-card {
		margin: 0;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-subtle);
		overflow: hidden;
	}

	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 10px 14px;
		background: var(--paper-2);
		border-bottom: 1px solid var(--line);
	}

	.title-tag {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		color: var(--ink-2);
		font-size: 0.75rem;
	}

	.dot {
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background: var(--ink-3);
	}

	.dot.live {
		background: var(--ok-ink);
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.tab {
		padding: 4px 8px;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--ink-3);
		font-size: 0.75rem;
		cursor: pointer;
		transition:
			color 120ms ease,
			background-color 120ms ease,
			border-color 120ms ease;
	}

	.tab:hover {
		color: var(--ink);
		background: var(--surface);
	}

	.tab.active {
		background: var(--surface);
		color: var(--accent);
		border-color: var(--line-ui);
		font-weight: 600;
	}

	.stage {
		position: relative;
		width: 100%;
		height: clamp(270px, 34vw, 350px);
		background: var(--paper);
		overflow: hidden;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		cursor: crosshair;
	}

	.hidden {
		display: none;
	}

	.fallback-svg {
		display: block;
		width: 100%;
		height: 100%;
	}

	.hud-spec {
		position: absolute;
		left: 12px;
		bottom: 10px;
		padding: 3px 8px;
		background: color-mix(in srgb, var(--surface) 92%, transparent);
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		font-size: 0.75rem;
		color: var(--ink-2);
		pointer-events: none;
	}

	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 9px 14px;
		border-top: 1px solid var(--line);
		font-size: 0.75rem;
		color: var(--ink-3);
	}

	.hint {
		color: var(--accent);
	}
</style>
