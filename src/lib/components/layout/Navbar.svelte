<script lang="ts">
	import { navItems, personalInfo } from '$lib/data/portfolio';
	import { activeSection } from '$lib/stores';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { cn } from '$lib/utils';
	import { goToSection } from '$lib/utils/scroll';

	let { class: className = '' }: { class?: string } = $props();

	let open = $state(false);
	let scrolled = $state(false);

	const routeId = $derived(page.route.id ?? '/');
	const isHome = $derived(routeId === '/');

	$effect(() => {
		const onScroll = () => (scrolled = window.scrollY > 12);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	function isActive(itemId: string): boolean {
		if (itemId === 'work') return routeId.startsWith('/work');
		if (itemId === 'engineering') return routeId.startsWith('/engineering');
		return isHome && $activeSection === itemId;
	}

	function handleNav(event: MouseEvent, href: string) {
		open = false;
		if (href.startsWith('/#') && isHome) {
			goToSection(event, href.slice(1));
			return;
		}
		if (href === '/' && isHome) {
			goToSection(event, '#hero');
			return;
		}
		if (href.startsWith('#')) {
			if (isHome) goToSection(event, href);
			else {
				event.preventDefault();
				goto(`/${href}`);
			}
		}
	}
</script>

<header class={cn('topbar no-print', (scrolled || open) && 'solid', className)}>
	<div class="sheet bar">
		<a class="brand" href="/" onclick={(e) => handleNav(e, '/')} aria-label="{personalInfo.displayName} — home">
			<span class="brand-name">{personalInfo.name}</span>
			<span class="brand-tag mono">S.Kom. · Go / TS</span>
		</a>

		<nav aria-label="Main">
			{#each navItems as item (item.id)}
				<a
					class="nav-link"
					href={item.href}
					onclick={(e) => handleNav(e, item.href)}
					aria-current={isActive(item.id) ? 'page' : undefined}
				>
					{item.label}
				</a>
			{/each}
		</nav>

		<div class="actions">
			<a
				class="cv-btn mono"
				href="/resume"
				aria-current={routeId.startsWith('/resume') ? 'page' : undefined}
			>
				CV / Resume
			</a>
			<button
				type="button"
				class="menu-btn mono"
				onclick={() => (open = !open)}
				aria-expanded={open}
				aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
			>
				{open ? 'Close' : 'Menu'}
			</button>
		</div>
	</div>

	{#if open}
		<div class="mobile-panel">
			<div class="sheet">
				<nav aria-label="Mobile">
					{#each navItems as item, i (item.id)}
						<a
							class="mobile-link"
							href={item.href}
							onclick={(e) => handleNav(e, item.href)}
						>
							<span class="mono idx">{String(i + 1).padStart(2, '0')}</span>
							<span>{item.label}</span>
						</a>
					{/each}
					<a class="mobile-link" href="/resume" onclick={() => (open = false)}>
						<span class="mono idx">05</span>
						<span>CV / Resume</span>
					</a>
				</nav>
			</div>
		</div>
	{/if}
</header>

<style>
	.topbar {
		position: fixed;
		inset: 0 0 auto 0;
		z-index: 50;
		height: var(--topbar-h);
		border-bottom: 1px solid var(--line);
		background: color-mix(in srgb, var(--paper) 92%, transparent);
		backdrop-filter: blur(8px);
	}

	.topbar.solid {
		border-bottom-color: var(--line-ui);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		height: var(--topbar-h);
	}

	.brand {
		display: inline-flex;
		align-items: baseline;
		gap: 10px;
		text-decoration: none;
		color: var(--ink);
		white-space: nowrap;
	}

	.brand-name {
		font-weight: 700;
		font-size: 1.05rem;
		letter-spacing: -0.02em;
	}

	.brand-tag {
		display: none;
		font-size: 0.75rem;
		color: var(--ink-3);
	}

	nav {
		display: none;
		align-items: center;
		gap: 4px;
	}

	.nav-link {
		padding: 6px 12px;
		border-radius: var(--radius-sm);
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--ink-2);
		text-decoration: none;
		transition:
			color 120ms ease,
			background-color 120ms ease;
	}

	.nav-link:hover {
		color: var(--ink);
		background: var(--paper-2);
	}

	.nav-link[aria-current='page'] {
		color: var(--accent-soft-ink);
		background: var(--accent-soft);
		font-weight: 600;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.cv-btn {
		display: inline-flex;
		align-items: center;
		padding: 7px 12px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--accent);
		background: var(--accent);
		color: var(--surface);
		font-size: 0.75rem;
		font-weight: 550;
		text-decoration: none;
		transition: background-color 140ms ease;
	}

	.cv-btn:hover {
		background: var(--ink);
		border-color: var(--ink);
	}

	.menu-btn {
		padding: 7px 11px;
		border: 1px solid var(--line-ui);
		border-radius: var(--radius-sm);
		background: var(--surface);
		color: var(--ink);
		font-size: 0.75rem;
		cursor: pointer;
	}

	.mobile-panel {
		background: var(--surface);
		border-bottom: 1px solid var(--line-ui);
	}

	.mobile-panel nav {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		padding: 8px 0 14px;
	}

	.mobile-link {
		display: flex;
		align-items: baseline;
		gap: 14px;
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
		color: var(--ink);
		text-decoration: none;
		font-weight: 520;
	}

	.mobile-link:last-child {
		border-bottom: none;
	}

	.idx {
		font-size: 0.75rem;
		color: var(--ink-3);
	}

	@media (min-width: 820px) {
		nav {
			display: flex;
		}
		.menu-btn,
		.mobile-panel {
			display: none;
		}
	}

	@media (min-width: 1024px) {
		.brand-tag {
			display: inline;
		}
	}
</style>
