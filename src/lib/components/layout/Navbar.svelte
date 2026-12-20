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

<header class={cn('topbar no-print', scrolled && 'solid', className)}>
	<div class="bar">
		<div class="half">
			<a class="mark" href="/" onclick={(e) => handleNav(e, '/')} aria-label="{personalInfo.displayName} — home">
				<span class="mono mark-text">AR</span>
			</a>
			<span class="mono name">{personalInfo.name}</span>
			<span class="mono place">{personalInfo.location}</span>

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

	/* Aturan ini sebelumnya TIDAK dibatasi media query, sehingga mengalahkan
	   `.name` di desktop (spesifisitas 0,2,1 vs 0,1). Akibatnya nama di desktop
	   terpaksa 13px dan berjarak 14px, padahal label tempat di sebelahnya 14px
	   dan acuan menaruh konten 80px setelah sel mark. */
	@media (max-width: 979px) {
		.half:first-child .name {
			display: flex;
			margin-left: 20px;
			font-size: 0.875rem;
			font-weight: 500;
			letter-spacing: 0.01em;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.right {
		flex: 0 0 auto;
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

	/* Mobile: tautan disembunyikan, diganti menu. (Selector ini sebelumnya rusak
	   oleh pembersihan lensa: `.links,` kosong menyatu dengan `.resume`,
	   sehingga tautan desktop ikut tampil dan navbar melebar 616px di 390px.) */
	.links {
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

	/* Kontrol full-bleed tidak boleh bergeser oleh margin negatif untuk tautan
	   teks pendek pada aturan coarse-pointer global. */
	.mark,
	.resume,
	.menu-btn,
	.mobile-link {
		margin-inline: 0;
	}

	@media (min-width: 980px) {
		.bar {
			display: grid;
			grid-template-columns: 1fr 1fr;
		}

		/* Konten kiri mulai di x=140 (80px setelah sel mark 60px), sama dengan
		   acuan Aspen. Nama adalah identitas, jadi 16px; label tempat 14px. */
		.name {
			display: flex;
			margin-left: 80px;
			font-size: 1rem;
			font-weight: 500;
			line-height: 1;
			letter-spacing: 0.01em;
		}

		.place {
			display: flex;
			margin-left: 40px;
			font-size: 0.875rem;
			line-height: 1;
			letter-spacing: 0.02em;
		}

		/* Separuh kanan mulai di garis tengah: tautan pad 20px, lalu sel Resume
		   200px. `flex: 1` WAJIB: tanpa itu tautan hanya selebar isinya dan
		   tombol Resume berhenti di x=1255, menyisakan 185px kosong di pojok
		   kanan (acuan Aspen: tombol menempel 1240..1440). */
		.links {
			display: flex;
			flex: 1 1 auto;
			align-items: center;
			gap: 8px;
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


		.right {
			margin-left: 0;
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
