<script lang="ts">
	import { personalInfo } from '$lib/data/portfolio';
	import { cn } from '$lib/utils';

	let { class: className = '' }: { class?: string } = $props();
</script>

<footer class={cn('footer no-print', className)}>
	<div class="sheet inner">
		<div class="brand">
			<p class="name">{personalInfo.fullName}</p>
			<p class="mono sub">
				Backend-Deep Product & Systems Engineer · {personalInfo.location} · Origin: {personalInfo.origin}
			</p>
		</div>

		<nav class="links" aria-label="Footer navigation">
			<a class="link" href="/work">Work</a>
			<a class="link" href="/engineering">Engineering</a>
			<a class="link" href="/resume">Resume</a>
			<a class="link" href="/services">Services</a>
			<a class="link" href={personalInfo.github} target="_blank" rel="noopener noreferrer">GitHub</a>
			<a class="link" href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
			<a class="link" href="mailto:{personalInfo.email}">Email</a>
		</nav>

		<p class="mono meta">
			© 2026 · SvelteKit 5 + WebGL2 Bayer · Verified {personalInfo.lastVerified}
		</p>
	</div>
</footer>

<style>
	.footer {
		background: var(--paper-2);
		border-top: 1px solid var(--line);
	}

	.inner {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding-block: 28px;
	}

	.name {
		font-weight: 680;
		font-size: 1rem;
		color: var(--ink);
	}

	.sub,
	.meta {
		margin-top: 4px;
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 18px;
		font-size: 0.875rem;
	}

	@media (min-width: 900px) {
		.inner {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
		}
	}
</style>
