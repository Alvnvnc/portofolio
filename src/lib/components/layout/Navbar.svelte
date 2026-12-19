<script lang="ts">
	import { navItems, personalInfo, audienceLenses } from '$lib/data/portfolio';
	import { activeSection } from '$lib/stores';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { cn } from '$lib/utils';
	import { goToSection } from '$lib/utils/scroll';
	import type { AudienceLens } from '$lib/types';

	let { class: className = '' }: { class?: string } = $props();

	let open = $state(false);
	let scrolled = $state(false);

	const routeId = $derived(page.route.id ?? '/');
	const isHome = $derived(routeId === '/');
	const VALID_LENSES = new Set<AudienceLens>(['all', 'product', 'devops', 'iot']);
	const rawLens = $derived(page.url.searchParams.get('lens'));
	const lens = $derived<AudienceLens>(
		rawLens && VALID_LENSES.has(rawLens as AudienceLens) ? (rawLens as AudienceLens) : 'all'
	);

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

	const shortLens: Record<AudienceLens, string> = { all: 'All', product: 'Product', devops: 'DevOps', iot: 'IoT' };

	function selectLens(next: AudienceLens) {
		goto(next === 'all' ? '/' : `/?lens=${next}`, { replaceState: true, noScroll: true, keepFocus: true });
	}
</script>

<header class={cn('topbar no-print', scrolled && 'solid', className)}>
	<div class="bar">
		<div class="half">
			<a class="mark" href="/" onclick={(e) => handleNav(e, '/')} aria-label="{personalInfo.displayName} — home">
				<span class="mono mark-text">AR</span>
			</a>
			<span class="mono name">{personalInfo.name}</span>
			<span class="mono place">{personalInfo.location}</span>
			{#if isHome}
				<div class="lens" role="group" aria-label="Role focus">
					{#each audienceLenses as item (item.id)}
						<button
							type="button"
							class="lens-btn mono"
							class:active={lens === item.id}
							aria-pressed={lens === item.id}
							onclick={() => selectLens(item.id)}
						>
							{shortLens[item.id]}
						</button>
					{/each}
				</div>
			{/if}

		</div>

		<div class="half right">
			<nav class="links" aria-label="Main">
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

			<a class="resume" href="/resume" aria-current={routeId.startsWith('/resume') ? 'page' : undefined}>
				<span>Resume</span>
				<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
					<path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4" />
				</svg>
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
			<nav aria-label="Mobile">
				{#each navItems as item (item.id)}
					<a class="mobile-link" href={item.href} onclick={(e) => handleNav(e, item.href)}>
						{item.label}
					</a>
				{/each}
				{#each audienceLenses as item (item.id)}
					{#if isHome}
						<button type="button" class="mobile-link lens-mobile" aria-pressed={lens === item.id} onclick={() => { selectLens(item.id); open = false; }}>
							Lens: {item.label}
						</button>
					{/if}
				{/each}
			</nav>
		</div>
	{/if}
</header>

<style>
	.topbar {
		position: sticky;
		top: 0;
		z-index: 40;
		background: var(--surface);
		border-bottom: 1px solid var(--rule);
	}

	.bar {
		display: flex;
		align-items: stretch;
		justify-content: space-between;
		height: 60px;
	}

	.half {
		display: flex;
		align-items: stretch;
		min-width: 0;
	}

	/* Mobile: separuh kiri mengisi sisa ruang dan memuat nama, supaya tidak ada
	   sel putih kosong antara mark AR dan Resume (label tempat disembunyikan). */
	.half:first-child {
		flex: 1 1 auto;
		min-width: 0;
		overflow: hidden;
	}

	.half:first-child .name {
		display: flex;
		margin-left: 14px;
		font-size: 0.8125rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.right {
		margin-left: auto;
	}

	.mark {
		display: grid;
		place-items: center;
		width: 60px;
		flex: none;
		background: var(--cell-dark);
		color: #ffffff;
		text-decoration: none;
	}

	.mark-text {
		font-size: 1.05rem;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	.name,
	.place {
		display: none;
		align-items: center;
		white-space: nowrap;
	}

	.name {
		margin-left: 16px;
		font-size: 1rem;
		font-weight: 600;
	}

	.links,
	.lens {
		display: none;
	}

	.resume {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 60px;
		padding: 0 20px;
		background: var(--cell-dark);
		color: #ffffff;
		text-decoration: none;
		font-size: 1rem;
		font-weight: 450;
		white-space: nowrap;
	}

	.menu-btn {
		height: 60px;
		padding: 0 20px;
		border: 0;
		border-left: 1px solid var(--rule);
		background: var(--surface);
		color: var(--ink);
		font-size: 0.875rem;
		cursor: pointer;
	}

	.mobile-panel {
		border-top: 1px solid var(--rule);
		background: var(--surface);
	}

	.mobile-link {
		display: block;
		width: 100%;
		padding: 14px 20px;
		border: 0;
		border-bottom: 1px solid var(--line);
		background: var(--surface);
		color: var(--ink);
		text-align: left;
		text-decoration: none;
		font-size: 1.05rem;
	}

	.lens-mobile[aria-pressed='true'] {
		background: var(--cell-dark);
		color: #ffffff;
	}

	@media (min-width: 980px) {
		.bar {
			display: grid;
			grid-template-columns: 1fr 1fr;
		}

		/* label tempat pada x=140 (80px setelah sel mark 60px) seperti referensi */
		.place {
			display: flex;
			margin-left: 80px;
			font-size: 0.875rem;
			line-height: 1;
			letter-spacing: 0.02em;
		}

		/* separuh kanan mulai di garis tengah: tautan pad 20px, lens, lalu sel Resume 200px */
		.links,
		.lens {
			display: flex;
			align-items: center;
			gap: 8px;
		}

		.links {
			padding-left: 20px;
		}

		.nav-link {
			padding: 0 4px;
			color: var(--ink);
			text-decoration: none;
			font-size: 1rem;
			font-weight: 450;
			line-height: 1.3;
		}

		.nav-link[aria-current='page'] {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 4px;
		}

		.lens {
			margin-left: auto;
			margin-right: 20px;
			gap: 2px;
		}

		.right {
			margin-left: 0;
		}

		.lens-btn {
			padding: 5px 8px;
			border: 1px solid transparent;
			background: transparent;
			color: var(--ink-3);
			font-size: 0.75rem;
			letter-spacing: 0.06em;
			text-transform: uppercase;
			cursor: pointer;
		}

		.lens-btn:hover {
			color: var(--ink);
			border-color: var(--line-ui);
		}

		.lens-btn.active {
			background: var(--cell-dark);
			color: #ffffff;
		}

		.resume {
			justify-content: space-between;
			width: 200px;
		}

		.menu-btn,
		.mobile-panel {
			display: none;
		}
	}
</style>
