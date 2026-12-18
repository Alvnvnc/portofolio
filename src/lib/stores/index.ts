import { writable } from 'svelte/store';
import type { AudienceLens } from '$lib/types';

export type Section = 'hero' | 'work' | 'engineering' | 'experience' | 'skills' | 'contact';

function isValidSection(id: string): id is Section {
	return ['hero', 'work', 'engineering', 'experience', 'skills', 'contact'].includes(id);
}

function createSectionStore() {
	const { subscribe, set } = writable<Section>('hero');

	return {
		subscribe,
		set,
		setFromScroll: (id: string) => {
			if (isValidSection(id)) set(id);
		}
	};
}

export const activeSection = createSectionStore();
export const activeLens = writable<AudienceLens>('all');
