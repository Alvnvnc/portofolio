<script lang="ts">
	import { credentials, education, experiences } from '$lib/data/portfolio';
	import SectionHead from '$lib/components/ui/SectionHead.svelte';
	import { reveal } from '$lib/utils/motion';
</script>

<section id="experience" class="section">
	<div class="sheet">
		<SectionHead
			index="03"
			label="Experience & Education"
			short="Experience"
			title="Verified career timeline"
			note="Graduated on time from Informatics ITS in August 2026 while shipping client MIS, bilingual CMS, and multi-tenant IoT systems."
		/>

		<div class="timeline">
			{#each experiences as job (job.id)}
				<article class="entry" use:reveal={30} data-reveal>
					<div class="period-col">
						<p class="mono period">{job.period.start} — {job.period.end}</p>
						<span class="badge badge--navy type-tag">{job.engagementType}</span>
					</div>

					<div class="body-col">
						<h3 class="role">{job.position}</h3>
						<p class="where mono">{job.company} · {job.location}</p>
						<p class="desc">{job.description}</p>
						<ul class="wins">
							{#each job.achievements as win (win)}
								<li>{win}</li>
							{/each}
						</ul>
						<p class="tech mono">{job.techStack.join(' · ')}</p>
					</div>
				</article>
			{/each}

			{#each education as edu (edu.institution)}
				<article class="entry edu" use:reveal={30} data-reveal>
					<div class="period-col">
						<p class="mono period">{edu.period.start} — {edu.period.end}</p>
						<span class="badge badge--ok type-tag">GPA {edu.gpa}</span>
					</div>

					<div class="body-col">
						<h3 class="role">{edu.degree} in {edu.field}</h3>
						<p class="where mono">{edu.institution} · {edu.honors}</p>
						<p class="desc">
							<strong>Final Project (Grade {edu.thesisGrade}):</strong> {edu.thesisTitle}.
						</p>
						<ul class="wins">
							{#each edu.highlights as h (h)}
								<li>{h}</li>
							{/each}
						</ul>
					</div>
				</article>
			{/each}
		</div>

		<dl class="creds">
			{#each credentials as item (item.label)}
				<div class="cred-card panel">
					<dt class="mono">{item.label}</dt>
					<dd class="cval">{item.value}</dd>
					<dd class="cdet">{item.detail}</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>

<style>
	.timeline {
		margin-top: 28px;
		border-top: 1px solid var(--line);
	}

	.entry {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 14px;
		padding-block: 24px;
		border-bottom: 1px solid var(--line);
	}

	.period {
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--ink);
	}

	.type-tag {
		margin-top: 8px;
	}

	.role {
		font-size: 1.2rem;
		font-weight: 680;
		color: var(--ink);
	}

	.where {
		margin-top: 4px;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.desc {
		margin-top: 10px;
		font-size: 0.95rem;
		line-height: 1.62;
		color: var(--ink-2);
		max-width: 68ch;
	}

	.wins {
		margin-top: 12px;
		padding-left: 18px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		list-style: disc;
		color: var(--ink-2);
		font-size: 0.92rem;
		max-width: 72ch;
	}

	.tech {
		margin-top: 12px;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.creds {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 14px;
		margin-top: 24px;
	}

	.cred-card {
		padding: 16px 18px;
	}

	.cred-card dt {
		font-size: var(--fs-small);
		color: var(--ink-3);
		text-transform: uppercase;
	}

	.cval {
		margin-top: 4px;
		font-weight: 650;
		font-size: 0.95rem;
		color: var(--ink);
	}

	.cdet {
		margin-top: 4px;
		font-size: 0.85rem;
		color: var(--ink-2);
	}

	@media (min-width: 860px) {
		.entry {
			grid-template-columns: 220px minmax(0, 1fr);
			gap: 32px;
		}
	}
</style>
