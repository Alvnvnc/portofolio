import { error } from '@sveltejs/kit';
import { auditFindings, getProjectBySlug, projects } from '$lib/data/portfolio';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const project = getProjectBySlug(params.slug);
	if (!project) {
		throw error(404, { message: `Case study "${params.slug}" was not found.` });
	}

	const relatedFindings = (project.whatBroke ?? [])
		.map((fid) => auditFindings.find((f) => f.id === fid))
		.filter((item): item is NonNullable<typeof item> => Boolean(item));

	const idx = projects.findIndex((p) => p.slug === project.slug);
	const prevProject = idx > 0 ? projects[idx - 1] : projects[projects.length - 1];
	const nextProject = idx < projects.length - 1 ? projects[idx + 1] : projects[0];

	return {
		project,
		relatedFindings,
		prevProject,
		nextProject
	};
};
