<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';
	import { goToSection } from '$lib/utils/scroll';

	let {
		href,
		variant = 'primary',
		type = 'button',
		disabled = false,
		external = false,
		onclick,
		children,
		class: className = ''
	}: {
		href?: string;
		variant?: 'primary' | 'secondary' | 'ghost';
		type?: 'button' | 'submit';
		disabled?: boolean;
		external?: boolean;
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
		class?: string;
	} = $props();

	function handleClick(event: MouseEvent) {
		if (onclick) {
			onclick(event);
			return;
		}
		if (href?.startsWith('#')) goToSection(event, href);
	}
</script>

{#if href}
	<a
		{href}
		target={external ? '_blank' : undefined}
		rel={external ? 'noopener noreferrer' : undefined}
		class={cn('btn', variant, className)}
		onclick={handleClick}
	>
		{@render children()}
	</a>
{:else}
	<button {type} {disabled} class={cn('btn', variant, className)} {onclick}>
		{@render children()}
	</button>
{/if}

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.7rem 1.25rem;
		border: 1px solid var(--accent);
		border-radius: var(--radius-sm);
		font-family: var(--font-sans);
		font-weight: 560;
		font-size: 0.9375rem;
		line-height: 1.2;
		text-decoration: none;
		cursor: pointer;
		transition:
			background-color 140ms ease,
			color 140ms ease,
			border-color 140ms ease,
			transform 140ms ease;
	}

	.btn:hover:not(:disabled) {
		transform: translateY(-1px);
	}

	.btn:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.primary {
		background: var(--accent);
		color: var(--surface);
		border-color: var(--accent);
	}

	.primary:hover:not(:disabled) {
		background: var(--ink);
		border-color: var(--ink);
	}

	.secondary {
		background: var(--surface);
		color: var(--ink);
		border-color: var(--line-ui);
	}

	.secondary:hover:not(:disabled) {
		border-color: var(--accent);
		color: var(--accent);
	}

	.ghost {
		background: transparent;
		color: var(--ink-2);
		border-color: transparent;
		padding-inline: 0.65rem;
	}

	.ghost:hover:not(:disabled) {
		color: var(--signal);
		background: var(--accent-soft);
	}
</style>
