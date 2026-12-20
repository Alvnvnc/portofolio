<script lang="ts">
	import Action from '$lib/components/ui/Action.svelte';
	import ProjectDiagram from '$lib/components/sections/ProjectDiagram.svelte';
	import { services } from '$lib/data/portfolio';

	let { data } = $props();
	const service = $derived(data.service);
	const relatedProjects = $derived(data.relatedProjects);
	const otherServices = $derived(services.filter((s) => s.id !== service.id));

	const SITE = 'https://alvnvnc.site';
	const url = $derived(`${SITE}/services/${service.id}`);

	const graph = $derived({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Service',
				'@id': `${url}#service`,
				name: service.title,
				description: service.seo?.description ?? service.description,
				url,
				serviceType: service.title,
				provider: {
					'@type': 'Person',
					'@id': `${SITE}/#person`,
					name: 'Alvin Vincent Oswald Reba',
					jobTitle: 'Backend-Deep Product & Systems Engineer',
					url: SITE
				},
				areaServed: { '@type': 'Place', name: 'Worldwide' },
				availableChannel: {
					'@type': 'ServiceChannel',
					serviceUrl: `${SITE}/#contact`
				},
				hasOfferCatalog: {
					'@type': 'OfferCatalog',
					name: `${service.title} — deliverables`,
					itemListElement: (service.features ?? []).map((feature) => ({
						'@type': 'Offer',
						itemOffered: { '@type': 'Service', name: feature }
					}))
				}
			},
			{
				'@type': 'BreadcrumbList',
				'@id': `${url}#breadcrumbs`,
				itemListElement: [
					{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
					{ '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE}/services` },
					{ '@type': 'ListItem', position: 3, name: service.title, item: url }
				]
			}
		]
	});
</script>

<svelte:head>
	<title>{service.seo?.title ?? `${service.title} | Alvin Vincent`}</title>
	<meta name="description" content={service.seo?.description ?? service.description} />
	{#if service.seo?.keywords}
		<meta name="keywords" content={service.seo.keywords.join(', ')} />
	{/if}
	<link rel="canonical" href={url} />

	<meta property="og:title" content={service.seo?.title ?? service.title} />
	<meta property="og:description" content={service.seo?.description ?? service.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={`${SITE}/images/og-card.png`} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="{service.title} — Alvin Vincent" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={service.seo?.title ?? service.title} />
	<meta name="twitter:description" content={service.seo?.description ?? service.description} />
	<meta name="twitter:image" content={`${SITE}/images/og-card.png`} />

	{@html `<script type="application/ld+json">${JSON.stringify(graph)}</script>`}
</svelte:head>

<section class="head">
	<div class="sheet">
		<a class="back mono" href="/services">← all services</a>
		<p class="kicker code-line">
			<span class="mono num">{service.code}</span>
			<span class="sq" aria-hidden="true"></span>
			delivery specification
		</p>
		<h1 class="display title">{service.title}</h1>
		<p class="lead">{service.description}</p>
		<p class="tech mono">{service.techStack.join(' · ')}</p>
	</div>
</section>

<section class="section">
	<div class="sheet">
		<div class="panel spec-panel">
			<h2 class="kicker spec-kicker">Scope & architecture</h2>
			<p class="body-copy mt-4">{service.longDescription ?? service.description}</p>
		</div>
	</div>
</section>

{#if service.features?.length}
	<section class="section">
		<div class="sheet">
			<h2 class="kicker spec-kicker">Deliverables</h2>
			<ul class="features mt-6">
				{#each service.features as feature (feature)}
					<li class="panel feature-item">
						<span class="tick" aria-hidden="true"></span>
						<span>{feature}</span>
					</li>
				{/each}
			</ul>
		</div>
	</section>
{/if}

{#if service.process?.length}
	<section class="section">
		<div class="sheet">
			<h2 class="kicker spec-kicker">Delivery sequence</h2>
			<ol class="steps mt-6">
				{#each service.process as step, i (step)}
					<li class="panel step-item">
						<span class="step-index mono">{String(i + 1).padStart(2, '0')}</span>
						<span class="step-text">{step}</span>
					</li>
				{/each}
			</ol>
		</div>
	</section>
{/if}

{#if relatedProjects.length > 0}
	<section class="section">
		<div class="sheet">
			<h2 class="kicker spec-kicker">Related production systems</h2>
			<div class="evidence mt-6">
				{#each relatedProjects as project (project.slug)}
					<a class="panel evidence-card" href="/work/{project.slug}">
						<div class="frame">
							<ProjectDiagram kind={project.diagramKind ?? 'dolphin'} />
						</div>
						<div class="ev-body">
							<span class="mono ev-code">{project.code}</span>
							<h3>{project.title}</h3>
							<p>{project.summary}</p>
						</div>
					</a>
				{/each}
			</div>
		</div>
	</section>
{/if}

{#if otherServices.length > 0}
	<section class="section">
		<div class="sheet">
			<h2 class="kicker spec-kicker">Other engagement areas</h2>
			<ul class="others mt-5">
				{#each otherServices as other (other.id)}
					<li>
						<a href="/services/{other.id}">{other.title}</a>
						<span class="mono">{other.code}</span>
					</li>
				{/each}
			</ul>
		</div>
	</section>
{/if}

<section class="section section--alt">
	<div class="sheet cta-inner">
		<div>
			<h2 class="display cta-title">Need {service.title.toLowerCase()}?</h2>
			<p class="lead mt-3">
				Send the current architecture or bottleneck. You will get an honest response on scope,
				constraints, and timeline.
			</p>
		</div>
		<Action href="/#contact" variant="primary">Discuss scope</Action>
	</div>
</section>

<style>
	.head {
		padding-top: calc(var(--topbar-h) + clamp(28px, 5vh, 48px));
		padding-bottom: clamp(28px, 4vh, 44px);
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

	.code-line {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--accent);
		margin-bottom: 10px;
	}

	.sq {
		width: 6px;
		height: 6px;
		background: var(--signal);
		display: inline-block;
	}

	.title {
		font-size: clamp(2rem, 4.4vw, 3.1rem);
		color: var(--ink);
		margin-bottom: 14px;
	}

	.tech {
		margin-top: 16px;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.spec-panel {
		padding: clamp(22px, 3vw, 32px);
	}

	.spec-kicker {
		color: var(--accent);
	}

	.features {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 12px;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
	}

	.feature-item {
		padding: 16px 18px;
		display: flex;
		align-items: flex-start;
		gap: 10px;
		font-size: 0.94rem;
		color: var(--ink-2);
	}

	.tick {
		width: 7px;
		height: 7px;
		margin-top: 8px;
		background: var(--signal);
		flex-shrink: 0;
	}

	.steps {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 12px;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
	}

	.step-item {
		padding: 16px 18px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.step-index {
		font-size: var(--fs-small);
		color: var(--signal);
		font-weight: 600;
	}

	.step-text {
		font-size: 0.94rem;
		color: var(--ink-2);
	}

	.evidence {
		display: grid;
		gap: 18px;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
	}

	.evidence-card {
		display: flex;
		flex-direction: column;
		text-decoration: none;
		color: inherit;
		overflow: hidden;
		transition: border-color 140ms ease, transform 140ms ease;
	}

	.evidence-card:hover {
		border-color: var(--accent);
		transform: translateY(-2px);
	}

	.frame {
		border-bottom: 1px solid var(--line);
		background: var(--paper-2);
	}

	.ev-body {
		padding: 16px 18px 18px;
	}

	.ev-code {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.ev-body h3 {
		font-size: 1.05rem;
		font-weight: 650;
		color: var(--ink);
		margin-top: 4px;
	}

	.ev-body p {
		font-size: 0.9rem;
		color: var(--ink-2);
		margin-top: 6px;
		line-height: 1.5;
	}

	.others {
		list-style: none;
		padding: 0;
		margin: 0;
		border-top: 1px solid var(--line);
	}

	.others li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 16px;
		padding: 14px 4px;
		border-bottom: 1px solid var(--line);
	}

	.others a {
		color: var(--ink);
		text-decoration: none;
		font-weight: 560;
	}

	.others a:hover {
		color: var(--signal);
	}

	.others span {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.cta-inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
	}

	.cta-title {
		font-size: clamp(1.5rem, 3vw, 2.1rem);
		color: var(--ink);
	}
</style>
