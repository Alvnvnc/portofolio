import { personalInfo, projects, services } from '$lib/data/portfolio';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const baseUrl = 'https://alvnvnc.site';
	const lastmod = personalInfo.lastVerified;

	const urls = [
		{ loc: `${baseUrl}/`, lastmod, changefreq: 'monthly', priority: '1.0' },
		{ loc: `${baseUrl}/work`, lastmod, changefreq: 'monthly', priority: '0.9' },
		{ loc: `${baseUrl}/engineering`, lastmod, changefreq: 'monthly', priority: '0.9' },
		{ loc: `${baseUrl}/resume`, lastmod, changefreq: 'monthly', priority: '0.85' },
		...projects.map((project) => ({
			loc: `${baseUrl}/work/${project.slug}`,
			lastmod,
			changefreq: 'monthly',
			priority: project.tier === 'flagship' ? '0.9' : '0.75'
		})),
		{ loc: `${baseUrl}/services`, lastmod, changefreq: 'monthly', priority: '0.6' },
		...services.map((service) => ({
			loc: `${baseUrl}/services/${service.id}`,
			lastmod,
			changefreq: 'monthly',
			priority: '0.55'
		}))
	];

	const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(url) => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
	)
	.join('\n')}
</urlset>`;

	return new Response(sitemap, {
		headers: {
			'Content-Type': 'application/xml',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
