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
						<span class="mono count">
							{service.relatedProjects.length} related {service.relatedProjects.length === 1 ? 'system' : 'systems'}
						</span>
					</div>
					<h2 class="card-title">{service.title}</h2>
					<p class="card-desc">{service.description}</p>
					<p class="mono card-stack">{service.techStack.join(' · ')}</p>
					<div class="card-foot">
						<a class="link mono" href="/services/{service.id}">View service details</a>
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
		padding-block: clamp(40px, 6vw, 72px);
		background: var(--surface);
	}

	.back {
		display: inline-block;
		font-size: var(--fs-small);
		color: var(--ink-3);
		text-decoration: none;
		margin-bottom: 20px;
	}

	.back:hover {
		color: var(--signal);
	}

	.grid {
		margin-top: 32px;
		display: grid;
		gap: 20px;
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.card {
		min-width: 0;
		padding: 24px;
		display: flex;
		flex-direction: column;
	}

	.card-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px 12px;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
	}

	.code {
		color: var(--accent);
		font-weight: 600;
	}

	.count {
		text-align: right;
	}

	.card-title {
		margin: 14px 0 0;
		font-size: 1.35rem;
		font-weight: 660;
		line-height: 1.25;
		color: var(--ink);
	}

	.card-desc {
		margin: 10px 0 0;
		font-size: 0.98rem;
		color: var(--ink-2);
		line-height: 1.6;
	}

	.card-stack {
		margin: 18px 0 24px;
		font-size: var(--fs-meta);
		line-height: 1.6;
		color: var(--ink-3);
		overflow-wrap: anywhere;
	}

	.card-foot {
		margin-top: auto;
		padding-top: 18px;
		border-top: 1px solid var(--line);
		font-size: 0.82rem;
	}

	.section {
		padding-block: clamp(40px, 5vw, 64px);
		background: var(--surface);
	}

	.section.section--alt {
		background: var(--paper-2);
	}

	.faq-list {
		margin-top: 32px;
		display: grid;
		gap: 12px;
	}

	.faq-item {
		padding: 0 20px;
	}

	.faq-q {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		min-height: 60px;
		cursor: pointer;
		font-weight: 620;
		line-height: 1.45;
		color: var(--ink);
		font-size: 1rem;
		list-style: none;
	}

	.faq-q::-webkit-details-marker {
		display: none;
	}

	.faq-q::after {
		content: '+';
		flex: none;
		color: var(--accent);
		font-family: var(--font-mono);
		font-size: 1.25rem;
		font-weight: 400;
	}

	.faq-item[open] .faq-q::after {
		content: '−';
	}

	.faq-a {
		max-width: 75ch;
		margin: 0;
		padding: 0 0 20px;
		color: var(--ink-2);
		font-size: 0.96rem;
		line-height: 1.65;
	}

	.cta-row {
		margin-top: 32px;
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}

	@media (max-width: 1100px) {
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 700px) {
		.page-head {
			padding-block: 32px 40px;
		}

		.back {
			margin-bottom: 28px;
		}

		.grid {
			margin-top: 28px;
			grid-template-columns: 1fr;
		}

		.card {
			padding: 20px;
		}

		.section {
			padding-block: 40px;
		}

		.faq-list {
			margin-top: 28px;
		}

		.faq-item {
			padding-inline: 16px;
		}
	}
</style>
