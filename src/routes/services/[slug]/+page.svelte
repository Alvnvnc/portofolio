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
	<div class="sheet head-grid">
		<a class="back mono" href="/services">← all services</a>
		<div class="head-primary">
			<p class="kicker code-line">
				<span class="mono num">{service.code}</span>
				<span class="sq" aria-hidden="true"></span>
				delivery specification
			</p>
			<h1 class="display title">{service.title}</h1>
		</div>
		<div class="head-secondary">
			<p class="lead">{service.description}</p>
			<p class="tech mono">
				<span class="tech-label">Core technologies</span>
				<span>{service.techStack.join(' · ')}</span>
			</p>
		</div>
	</div>
</section>

<section class="section">
	<div class="sheet">
		<header class="section-heading">
			<p class="kicker section-label"><span class="mono">01</span> / Overview</p>
			<h2 class="section-title">Scope & architecture</h2>
		</header>
		<div class="section-body">
			<div class="spec-panel">
				<p class="body-copy">{service.longDescription ?? service.description}</p>
			</div>
		</div>
	</div>
</section>

{#if service.features?.length}
	<section class="section">
		<div class="sheet">
			<header class="section-heading">
				<p class="kicker section-label"><span class="mono">02</span> / Capabilities</p>
				<h2 class="section-title">Deliverables</h2>
			</header>
			<div class="section-body">
				<ul class="features">
					{#each service.features as feature (feature)}
						<li class="panel feature-item">
							<span class="tick" aria-hidden="true"></span>
							<span>{feature}</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>
{/if}

{#if service.process?.length}
	<section class="section">
		<div class="sheet">
			<header class="section-heading">
				<p class="kicker section-label"><span class="mono">03</span> / Process</p>
				<h2 class="section-title">Delivery sequence</h2>
			</header>
			<div class="section-body">
				<ol class="steps">
					{#each service.process as step, i (step)}
						<li class="step-item">
							<span class="step-index mono">{String(i + 1).padStart(2, '0')}</span>
							<span class="step-text">{step}</span>
						</li>
					{/each}
				</ol>
			</div>
		</div>
	</section>
{/if}

{#if relatedProjects.length > 0}
	<section class="section">
		<div class="sheet">
			<header class="section-heading">
				<p class="kicker section-label"><span class="mono">04</span> / Evidence</p>
				<h2 class="section-title">Related production systems</h2>
			</header>
			<div class="section-body section-body--wide">
				<div class="evidence">
					{#each relatedProjects as project (project.slug)}
						<article class="panel evidence-card">
							<!-- A scrollable diagram needs keyboard focus; case-study links stay separate. -->
							<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
							<div
								class="frame"
								role="region"
								aria-label="Architecture diagram for {project.title}; scroll horizontally on small screens"
								tabindex="0"
							>
								<ProjectDiagram kind={project.diagramKind ?? 'dolphin'} />
								<span class="diagram-hint mono">Scroll horizontally to inspect</span>
							</div>
							<div class="ev-body">
								<div class="ev-meta mono">
									<span>{project.code}</span>
									<span>{project.period}</span>
								</div>
								<h3><a href="/work/{project.slug}">{project.title}</a></h3>
								<p class="ev-subtitle">{project.subtitle}</p>
								<ul class="ev-metrics">
									{#each project.metrics.slice(0, 2) as metric (metric.value)}
										<li>
											<strong class="mono">{metric.value}</strong>
											<span>{metric.label}</span>
										</li>
									{/each}
								</ul>
								<div class="ev-foot">
									<span class="ev-status">{project.statusLabel}</span>
									<a class="ev-link mono" href="/work/{project.slug}">Read case study</a>
								</div>
							</div>
						</article>
					{/each}
				</div>
			</div>
		</div>
	</section>
{/if}

{#if otherServices.length > 0}
	<section class="section">
		<div class="sheet">
			<header class="section-heading">
				<p class="kicker section-label"><span class="mono">05</span> / Related</p>
				<h2 class="section-title">Other engagement areas</h2>
			</header>
			<div class="section-body">
				<ul class="others">
					{#each otherServices as other (other.id)}
						<li>
							<a href="/services/{other.id}">
								<span class="other-title">{other.title}</span>
								<span class="other-code mono">{other.code}</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>
{/if}

<section class="section section--alt">
	<div class="sheet cta-inner">
		<div class="cta-copy">
			<p class="kicker section-label">Next step</p>
			<h2 class="display cta-title">Need help with {service.title}?</h2>
			<p class="lead">
				Send the current architecture or bottleneck. You will get an honest response on scope,
				constraints, and timeline.
			</p>
		</div>
		<Action href="/#contact" variant="primary">Discuss scope</Action>
	</div>
</section>

<style>
	.head {
		padding-block: clamp(40px, 6vw, 72px);
		background: var(--surface);
	}

	.head-grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 24px;
	}

	.back {
		grid-column: 1 / -1;
		justify-self: start;
		display: inline-block;
		font-size: var(--fs-small);
		color: var(--ink-3);
		text-decoration: none;
		margin-bottom: 20px;
	}

	.back:hover {
		color: var(--signal);
	}

	.head-primary,
	.head-secondary {
		min-width: 0;
	}

	.head-primary {
		grid-column: 1 / 8;
	}

	.head-secondary {
		grid-column: 8 / 13;
		align-self: end;
		border-left: 1px solid var(--line);
		padding: 0 0 6px 24px;
	}

	.code-line {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--accent);
		margin: 0 0 18px;
	}

	.sq {
		width: 6px;
		height: 6px;
		background: var(--signal);
		display: inline-block;
		flex: none;
	}

	.title {
		max-width: 12ch;
		margin: 0;
		font-size: clamp(2.6rem, 5.4vw, 4.9rem);
		line-height: 0.96;
		color: var(--ink);
		text-wrap: balance;
	}

	.head-secondary .lead {
		max-width: 46ch;
	}

	.tech {
		margin: 24px 0 0;
		font-size: var(--fs-small);
		line-height: 1.7;
		color: var(--ink-2);
	}

	.tech-label {
		display: block;
		margin-bottom: 6px;
		color: var(--ink-3);
		font-size: var(--fs-meta);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.section {
		padding-block: clamp(40px, 5vw, 64px);
		background: var(--surface);
	}

	.section.section--alt {
		background: var(--paper-2);
	}

	.section-heading {
		display: grid;
		grid-template-columns: 220px minmax(0, 1fr);
		gap: 32px;
		align-items: start;
		margin-bottom: 32px;
	}

	.section-label {
		margin: 0;
		padding-top: 7px;
		color: var(--ink-3);
	}

	.section-label .mono {
		margin-right: 6px;
		color: var(--accent);
	}

	.section-title {
		max-width: 24ch;
		margin: 0;
		color: var(--ink);
		font-size: clamp(1.65rem, 3vw, 2.5rem);
		font-weight: 560;
		line-height: 1.08;
		letter-spacing: -0.03em;
	}

	.section-body {
		min-width: 0;
		margin-left: 252px;
	}

	.section-body--wide {
		margin-left: 0;
	}

	.spec-panel {
		padding: clamp(24px, 3vw, 36px);
		background: var(--accent-soft);
		border-left: 4px solid var(--accent);
	}

	.spec-panel .body-copy {
		max-width: 68ch;
		font-size: clamp(1.05rem, 1.4vw, 1.2rem);
		line-height: 1.65;
	}

	.features {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 16px;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.feature-item {
		padding: 20px;
		display: flex;
		align-items: flex-start;
		gap: 12px;
		font-size: 1rem;
		line-height: 1.55;
		color: var(--ink-2);
	}

	.tick {
		width: 8px;
		height: 8px;
		margin-top: 7px;
		background: var(--signal);
		flex-shrink: 0;
	}

	.steps {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 20px;
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}

	.step-item {
		min-width: 0;
		padding-top: 18px;
		border-top: 1px solid var(--line);
	}

	.step-index {
		display: block;
		margin-bottom: 24px;
		font-size: var(--fs-small);
		color: var(--signal);
		font-weight: 600;
	}

	.step-text {
		display: block;
		font-size: 0.98rem;
		line-height: 1.55;
		color: var(--ink-2);
	}

	.evidence {
		display: grid;
		gap: 20px;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.evidence-card {
		min-width: 0;
		display: flex;
		flex-direction: column;
		color: inherit;
		overflow: hidden;
		transition: border-color 140ms ease;
	}

	.evidence-card:hover,
	.evidence-card:focus-within {
		border-color: var(--accent);
	}

	.frame {
		padding: 20px;
		border-bottom: 1px solid var(--line);
		background: var(--paper-2);
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		scrollbar-width: thin;
	}

	.frame :global(.diagram) {
		width: 100%;
		max-width: none;
	}

	.diagram-hint {
		display: none;
	}

	.ev-body {
		padding: 22px;
	}

	.ev-meta {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px 16px;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
	}

	.ev-body h3 {
		margin: 12px 0 0;
		font-size: 1.25rem;
		font-weight: 650;
		line-height: 1.25;
		color: var(--ink);
	}

	.ev-body h3 a {
		color: inherit;
		text-decoration: none;
	}

	.ev-body h3 a:hover {
		color: var(--signal);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.ev-subtitle {
		max-width: 62ch;
		margin: 8px 0 0;
		font-size: 0.96rem;
		color: var(--ink-2);
		line-height: 1.55;
	}

	.ev-metrics {
		list-style: none;
		padding: 0;
		margin: 18px 0 0;
		border-top: 1px solid var(--line);
	}

	.ev-metrics li {
		display: grid;
		grid-template-columns: minmax(100px, 0.34fr) minmax(0, 1fr);
		gap: 14px;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
	}

	.ev-metrics strong {
		color: var(--accent);
		font-size: 0.78rem;
		line-height: 1.45;
		overflow-wrap: anywhere;
	}

	.ev-metrics span {
		color: var(--ink-2);
		font-size: 0.82rem;
		line-height: 1.45;
	}

	.ev-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px 16px;
		margin-top: 16px;
	}

	.ev-status {
		max-width: 70%;
		color: var(--ink-3);
		font-size: var(--fs-meta);
		line-height: 1.45;
	}

	.ev-link {
		color: var(--signal);
		font-size: var(--fs-small);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.others {
		list-style: none;
		padding: 0;
		margin: 0;
		border-top: 1px solid var(--line);
	}

	.others li {
		border-bottom: 1px solid var(--line);
	}

	.others a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		width: 100%;
		min-height: 54px;
		margin: 0;
		padding: 14px 12px;
		color: var(--ink);
		text-decoration: none;
		font-weight: 560;
		transition: color 120ms ease, background-color 120ms ease;
	}

	.others a:hover {
		color: var(--accent);
		background: var(--accent-soft);
	}

	.other-title {
		min-width: 0;
		line-height: 1.4;
	}

	.other-code {
		flex: none;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.cta-inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: 32px;
	}

	.cta-copy {
		min-width: 0;
	}

	.cta-copy .section-label {
		margin-bottom: 12px;
		padding-top: 0;
		color: var(--accent);
	}

	.cta-title {
		max-width: 20ch;
		margin: 0;
		font-size: clamp(1.8rem, 3.4vw, 3rem);
		line-height: 1.02;
		color: var(--ink);
		text-wrap: balance;
	}

	.cta-copy .lead {
		max-width: 56ch;
		margin: 16px 0 0;
	}

	@media (max-width: 1100px) {
		.section-heading {
			grid-template-columns: 180px minmax(0, 1fr);
			gap: 24px;
		}

		.section-body {
			margin-left: 204px;
		}

		.section-body--wide {
			margin-left: 0;
		}

		.steps,
		.evidence {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.step-index {
			margin-bottom: 16px;
		}
	}

	@media (max-width: 900px) {
		.section-heading {
			grid-template-columns: 1fr;
			gap: 12px;
			margin-bottom: 24px;
		}

		.section-label {
			padding-top: 0;
		}

		.section-body,
		.section-body--wide {
			margin-left: 0;
		}

		.evidence {
			grid-template-columns: 1fr;
		}

		.cta-inner {
			grid-template-columns: 1fr;
			align-items: start;
		}
	}

	@media (max-width: 700px) {
		.head {
			padding-block: 32px 40px;
		}

		.head-grid {
			grid-template-columns: 1fr;
			gap: 0;
		}

		.back {
			margin-bottom: 28px;
		}

		.head-primary,
		.head-secondary {
			grid-column: 1;
		}

		.head-secondary {
			margin-top: 28px;
			padding: 24px 0 0;
			border-top: 1px solid var(--line);
			border-left: 0;
		}

		.title {
			max-width: 14ch;
			font-size: clamp(2.5rem, 12vw, 4rem);
		}

		.section {
			padding-block: 40px;
		}

		.features,
		.steps {
			grid-template-columns: 1fr;
		}

		.steps {
			gap: 20px;
		}

		.step-item {
			display: grid;
			grid-template-columns: 40px minmax(0, 1fr);
			gap: 12px;
		}

		.step-index {
			margin-bottom: 0;
		}

		.frame {
			padding: 16px;
		}

		.frame :global(.diagram) {
			width: 680px;
		}

		.diagram-hint {
			position: sticky;
			left: 0;
			display: block;
			width: max-content;
			margin-top: 12px;
			color: var(--ink-3);
			font-size: var(--fs-meta);
		}

		.ev-body {
			padding: 20px;
		}

		.ev-metrics li {
			grid-template-columns: minmax(88px, 0.38fr) minmax(0, 1fr);
		}

		.ev-foot {
			flex-direction: column;
		}

		.ev-status {
			max-width: 100%;
		}

		.cta-inner {
			gap: 24px;
		}
	}

	@media (max-width: 380px) {
		.title {
			font-size: 2.35rem;
		}

		.ev-metrics li {
			grid-template-columns: 1fr;
			gap: 4px;
		}
	}
</style>
