<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		Hero,
		Projects,
		EngineeringPreview,
		Experience,
		Skills,
		Contact
	} from '$lib/components';
	import { activeLens, activeSection } from '$lib/stores';
	import type { AudienceLens } from '$lib/types';
	import { applyInitialHash, syncUrlToSection } from '$lib/utils/scroll';

	const VALID_LENSES = new Set<AudienceLens>(['all', 'product', 'devops', 'iot']);

	function parseLens(raw: string | null): AudienceLens {
		return raw && VALID_LENSES.has(raw as AudienceLens) ? (raw as AudienceLens) : 'all';
	}

	const currentLens = $derived(parseLens(page.url.searchParams.get('lens')));

	$effect(() => {
		activeLens.set(currentLens);
	});

	function handleSelectLens(next: AudienceLens) {
		activeLens.set(next);
		const target = next === 'all' ? '/' : `/?lens=${next}`;
		goto(target, { replaceState: true, noScroll: true, keepFocus: true });
	}

	onMount(() => {
		applyInitialHash();

		const sections = document.querySelectorAll('section[id]');
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;
					activeSection.setFromScroll(entry.target.id);
					syncUrlToSection(entry.target.id);
				});
			},
			{ threshold: 0, rootMargin: '-45% 0px -50% 0px' }
		);
		sections.forEach((section) => observer.observe(section));
		return () => sections.forEach((section) => observer.unobserve(section));
	});
</script>

<Hero lens={currentLens} onSelectLens={handleSelectLens} />
<Projects lens={currentLens} />
<EngineeringPreview />
<Experience />
<Skills />
<Contact />
