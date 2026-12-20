<script lang="ts">
	import '../app.css';
	import { Navbar, Footer } from '$lib/components';
	import BackdropCanvas from '$lib/components/layout/BackdropCanvas.svelte';
	import { page } from '$app/state';
	import { personalInfo } from '$lib/data/portfolio';

	let { children } = $props();

	const SITE = 'https://alvnvnc.site';
	const isHome = $derived(page.route.id === '/');

	const personId = `${SITE}/#person`;
	const websiteId = `${SITE}/#website`;
	const profilePageId = `${SITE}/#profile`;

	const graph = $derived({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Person',
				'@id': personId,
				name: personalInfo.fullName,
				alternateName: personalInfo.name,
				jobTitle: 'Backend-Deep Product & Systems Engineer',
				description: `${personalInfo.tagline} Based in ${personalInfo.location}.`,
				url: SITE,
				email: `mailto:${personalInfo.email}`,
				alumniOf: {
					'@type': 'CollegeOrUniversity',
					name: 'Institut Teknologi Sepuluh Nopember (ITS)',
					url: 'https://www.its.ac.id'
				},
				address: {
					'@type': 'PostalAddress',
					addressLocality: 'Surabaya',
					addressRegion: 'East Java',
					addressCountry: 'ID'
				},
				sameAs: [personalInfo.linkedin, personalInfo.github].filter(Boolean),
				knowsAbout: [
					'Go',
					'TypeScript',
					'Next.js',
					'SvelteKit',
					'PostgreSQL',
					'InfluxDB',
					'REST API design',
					'IoT data pipelines',
					'MQTT',
					'CoAP',
					'Docker',
					'Kubernetes',
					'CI/CD',
					'WebGL2',
					'Clean Architecture'
				],
				knowsLanguage: ['Indonesian', 'English']
			},
			{
				'@type': 'WebSite',
				'@id': websiteId,
				url: SITE,
				name: 'Alvin Vincent Oswald Reba — Engineering Portfolio',
				description:
					'Production case studies, engineering standards, IoT telemetry systems, and verified CV of Alvin Vincent Oswald Reba.',
				inLanguage: 'en',
				publisher: { '@id': personId }
			},
			...(isHome
				? [
						{
							'@type': 'ProfilePage',
							'@id': profilePageId,
							url: `${SITE}/`,
							name: 'Alvin Vincent Oswald Reba — Backend-Deep Product & Systems Engineer',
							dateModified: personalInfo.lastVerified,
							mainEntity: { '@id': personId }
						}
					]
				: [])
		]
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<meta name="author" content={personalInfo.fullName} />
	{#if personalInfo.linkedin}
		<link rel="me" href={personalInfo.linkedin} />
	{/if}
	{#if personalInfo.github}
		<link rel="me" href={personalInfo.github} />
	{/if}
	{#if page.status < 400}
		<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
	{/if}

	{#if isHome}
		<link rel="canonical" href={`${SITE}/`} />
		<title>Alvin Vincent Oswald Reba — Backend-Deep Product & Systems Engineer</title>
		<meta
			name="description"
			content="Informatics graduate (ITS) building Go backends, PostgreSQL multi-tenant systems, IoT telemetry pipelines, and verified Kubernetes/Docker infrastructure."
		/>
		<meta
			name="keywords"
			content="Alvin Vincent Oswald Reba, Backend Engineer, Product Engineer, DevOps Engineer, Go developer, PostgreSQL, Next.js, SvelteKit, IoT MQTT CoAP, Kubernetes, Surabaya"
		/>
		<meta name="geo.region" content="ID-JI" />
		<meta name="geo.placename" content="Surabaya" />

		<meta property="og:title" content="Alvin Vincent Oswald Reba — Product & Systems Engineer" />
		<meta
			property="og:description"
			content="Go backends, PostgreSQL multi-tenant products, IoT telemetry pipelines, and verification-first CI/CD deployments."
		/>
		<meta property="og:type" content="profile" />
		<meta property="og:url" content={`${SITE}/`} />
		<meta property="og:site_name" content="Alvin Vincent — Engineering Portfolio" />
		<meta property="og:image" content={`${SITE}/images/og-card.png`} />
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
		<meta
			property="og:image:alt"
			content="Alvin Vincent Oswald Reba — Backend-Deep Product & Systems Engineer"
		/>
		<meta property="og:locale" content="en_US" />

		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:title" content="Alvin Vincent Oswald Reba — Product & Systems Engineer" />
		<meta
			name="twitter:description"
			content="Production case studies across Go APIs, multi-tenant MIS, IoT ingestion, and container infrastructure."
		/>
		<meta name="twitter:image" content={`${SITE}/images/og-card.png`} />
		<meta
			name="twitter:image:alt"
			content="Alvin Vincent Oswald Reba — Backend-Deep Product & Systems Engineer"
		/>
	{/if}

	{@html `<script type="application/ld+json">${JSON.stringify(graph)}</script>`}
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>

<!-- Latar 3D seluruh viewport (fixed, z-index -1). Sel grid yang transparan
     jadi jendela ke kanvas ini; lihat BackdropCanvas.svelte. -->
<!-- Hero memakai 'arch'; panel kurva pinned memakai fokus latar yang sama.
     Halaman dalam tetap 'telemetry'. -->
<BackdropCanvas mode={isHome ? 'arch' : 'telemetry'} />

<div class="page">
	<Navbar />

	<main id="main" class="flex-1">
		{@render children()}
	</main>

	<Footer />
</div>

<style>
	.page {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		/* Jangan beri latar: kanvas fixed di belakang harus tetap terlihat
		   lewat celah antar sel. Latar hanya di sel yang memang solid. */
		background: transparent;
	}

	.skip-link {
		position: fixed;
		top: -100px;
		left: 14px;
		z-index: 200;
		background: var(--accent);
		color: #ffffff;
		font-family: var(--font-mono);
		font-size: var(--fs-small);
		padding: 10px 14px;
		border-radius: var(--radius-sm);
		text-decoration: none;
		transition: top 120ms ease;
	}

	.skip-link:focus {
		top: 14px;
	}
</style>
