<script lang="ts">
	import Action from '$lib/components/ui/Action.svelte';
	import SectionHead from '$lib/components/ui/SectionHead.svelte';
	import { faqs, personalInfo, services } from '$lib/data/portfolio';

	const SITE = 'https://alvnvnc.site';
	const url = `${SITE}/services`;

	const graph = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'ProfessionalService',
				'@id': `${SITE}/#business`,
				name: 'Alvin Vincent Oswald Reba — Backend, Product & Infrastructure Consulting',
				description:
					'Secondary consulting and contract engagements in Go APIs, full-stack systems, IoT telemetry ingestion, and container infrastructure.',
				url,
				image: `${SITE}/images/og-card.png`,
				provider: { '@id': `${SITE}/#person` },
				areaServed: { '@type': 'Place', name: 'Worldwide' },
				availableLanguage: ['English', 'Indonesian'],
				hasOfferCatalog: {
					'@type': 'OfferCatalog',
					name: 'Engineering contract capabilities',
					itemListElement: services.map((service) => ({
						'@type': 'Offer',
						itemOffered: {
							'@type': 'Service',
							name: service.title,
							description: service.description,
							url: `${SITE}/services/${service.id}`
						}
					}))
				}
			},
			{
				'@type': 'FAQPage',
				'@id': `${url}#faq`,
				mainEntity: faqs.map((faq) => ({
					'@type': 'Question',
					name: faq.question,
					acceptedAnswer: { '@type': 'Answer', text: faq.answer }
				}))
			}
		]
	};
</script>

<svelte:head>
	<title>Services & Contract Capabilities — Alvin Vincent</title>
	<meta
		name="description"
		content="Secondary consulting and contract capabilities: backend engineering, end-to-end product delivery, IoT pipelines, and Docker/Kubernetes infrastructure."
	/>
	<link rel="canonical" href={url} />
	{@html `<script type="application/ld+json">${JSON.stringify(graph)}</script>`}
</svelte:head>

<section class="page-head">
	<div class="sheet">
		<a class="back mono" href="/">← back to portfolio</a>
		<SectionHead
			index="03"
			label="Secondary · Consulting"
			short="Services"
			title="Contract & consulting capabilities"
			note="Available alongside full-time backend/product engineering roles for focused greenfield builds, pipeline rescues, and deployment hardening."
		/>

		<div class="grid">
			{#each services as service (service.id)}
				<article class="panel card">
					<div class="card-top">
						<span class="mono code">{service.code}</span>
						<span class="mono count">{service.relatedProjects.length} proof system(s)</span>
					</div>
					<h2 class="card-title">{service.title}</h2>
					<p class="card-desc">{service.description}</p>
					<p class="mono card-stack">{service.techStack.join(' · ')}</p>
					<div class="card-foot">
						<a class="link mono" href="/services/{service.id}">Read specification →</a>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section section--alt">
	<div class="sheet">
		<SectionHead
			index="04"
			label="FAQ"
			short="FAQ"
			title="Scope, process, and ownership"
			note="Common questions from engineering leads and founders before starting a contract engagement."
		/>

		<div class="faq-list">
			{#each faqs as faq (faq.question)}
				<details class="panel faq-item">
					<summary class="faq-q">{faq.question}</summary>
					<p class="faq-a">{faq.answer}</p>
				</details>
			{/each}
		</div>

		<div class="cta-row">
			<Action href="/#contact" variant="primary">Contact {personalInfo.displayName}</Action>
			<Action href="/work" variant="secondary">Inspect shipped systems</Action>
		</div>
	</div>
</section>

<style>
	.page-head {
		padding-top: calc(var(--topbar-h) + clamp(28px, 5vh, 48px));
		padding-bottom: clamp(44px, 6vh, 68px);
	}

	.back {
		display: inline-block;
		font-size: var(--fs-small);
		color: var(--ink-3);
		text-decoration: none;
		margin-bottom: 18px;
	}

	.back:hover {
		color: var(--signal);
	}

	.grid {
		margin-top: 28px;
		display: grid;
		gap: 18px;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
	}

	.card {
		padding: 22px;
		display: flex;
		flex-direction: column;
	}

	.card-top {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.code {
		color: var(--accent);
		font-weight: 600;
	}

	.card-title {
		margin-top: 10px;
		font-size: 1.2rem;
		font-weight: 660;
		color: var(--ink);
	}

	.card-desc {
		margin-top: 8px;
		font-size: 0.94rem;
		color: var(--ink-2);
		line-height: 1.56;
	}

	.card-stack {
		margin-top: 14px;
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.card-foot {
		margin-top: auto;
		padding-top: 16px;
		font-size: 0.82rem;
	}

	.faq-list {
		margin-top: 28px;
		display: grid;
		gap: 12px;
	}

	.faq-item {
		padding: 16px 20px;
	}

	.faq-q {
		cursor: pointer;
		font-weight: 620;
		color: var(--ink);
		font-size: 1rem;
	}

	.faq-a {
		margin-top: 10px;
		color: var(--ink-2);
		font-size: 0.94rem;
		line-height: 1.6;
	}

	.cta-row {
		margin-top: 28px;
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
</style>
