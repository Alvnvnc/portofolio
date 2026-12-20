<script lang="ts">
	import { faqs, personalInfo } from '$lib/data/portfolio';
	import Action from '$lib/components/ui/Action.svelte';
	import SectionHead from '$lib/components/ui/SectionHead.svelte';

	const FORMSPREE_ID = 'mykdwlrj';

	let formData = $state({ name: '', email: '', topic: 'Full-time engineering role', message: '' });
	let isSubmitting = $state(false);
	let submitStatus = $state<'idle' | 'success' | 'error'>('idle');
	let copied = $state(false);

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(personalInfo.email);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			copied = false;
		}
	}

	async function handleSubmit(event: Event) {
		event.preventDefault();
		isSubmitting = true;
		submitStatus = 'idle';

		try {
			const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: formData.name,
					email: formData.email,
					service: formData.topic,
					message: formData.message
				})
			});

			if (response.ok) {
				submitStatus = 'success';
				formData = { name: '', email: '', topic: 'Full-time engineering role', message: '' };
			} else {
				submitStatus = 'error';
			}
		} catch {
			submitStatus = 'error';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<section id="contact" class="section">
	<div class="sheet">
		<SectionHead
			index="05"
			label="Contact"
			short="Contact"
			title="Get in touch"
			note="Open to full-time Backend (Go), Full-Stack / Product, and Systems or Release Engineering roles in Surabaya, across Indonesia, or remotely."
		/>

		<div class="grid">
			<div class="channels">
				<div class="panel info-box">
					<p class="kicker lbl">Direct channels</p>

					<div class="email-row">
						<a class="email link" href="mailto:{personalInfo.email}">{personalInfo.email}</a>
						<button type="button" class="copy-btn mono" onclick={copyEmail}>
							{copied ? 'Copied' : 'Copy'}
						</button>
					</div>

					<dl class="meta">
						<div>
							<dt class="mono">GitHub</dt>
							<dd>
								<a class="link" href={personalInfo.github} target="_blank" rel="noopener noreferrer">
									github.com/Alvnvnc ↗
								</a>
							</dd>
						</div>
						<div>
							<dt class="mono">LinkedIn</dt>
							<dd>
								<a class="link" href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">
									linkedin.com/in/alvin-reba ↗
								</a>
							</dd>
						</div>
						<div>
							<dt class="mono">Location</dt>
							<dd>{personalInfo.location} · Reply time under 1 working day</dd>
						</div>
					</dl>

					<div class="resume-row">
						<Action href="/resume" variant="secondary">View CV & printable resume</Action>
					</div>
				</div>

				<div class="faq">
					<h3 class="kicker faq-title">Common questions</h3>
					{#each faqs as faq (faq.question)}
						<details>
							<summary>{faq.question}</summary>
							<p>{faq.answer}</p>
						</details>
					{/each}
				</div>
			</div>

			<form class="panel" onsubmit={handleSubmit}>
				<div class="field">
					<label for="name">Your name</label>
					<input id="name" name="name" type="text" autocomplete="name" bind:value={formData.name} required />
				</div>

				<div class="field">
					<label for="email">Email</label>
					<input
						id="email"
						name="email"
						type="email"
						autocomplete="email"
						bind:value={formData.email}
						required
					/>
				</div>

				<div class="field">
					<label for="topic">Topic</label>
					<select id="topic" name="topic" bind:value={formData.topic}>
						<option value="Full-time engineering role">Full-time engineering role</option>
						<option value="Technical interview / walkthrough">Technical interview / walkthrough</option>
						<option value="Scoped project inquiry">Scoped project inquiry</option>
						<option value="General">General</option>
					</select>
				</div>

				<div class="field">
					<label for="message">Message</label>
					<textarea
						id="message"
						name="message"
						rows="4"
						placeholder="Role details, team stack, or system scope."
						bind:value={formData.message}
						required
					></textarea>
				</div>

				<Action type="submit" disabled={isSubmitting}>
					{isSubmitting ? 'Sending…' : 'Send message'}
				</Action>

				<div class="status mono" aria-live="polite">
					{#if submitStatus === 'success'}
						<p class="ok">Message received. I will reply within one working day.</p>
					{:else if submitStatus === 'error'}
						<p class="err">
							Could not deliver via form. Email directly:
							<a class="link" href="mailto:{personalInfo.email}">{personalInfo.email}</a>
						</p>
					{/if}
				</div>
			</form>
		</div>
	</div>
</section>

<style>
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 28px;
		margin-top: 28px;
		align-items: start;
	}

	.info-box {
		padding: 20px;
	}

	.lbl {
		color: var(--ink-3);
	}

	.email-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-top: 10px;
	}

	.email {
		font-size: 1.05rem;
		font-weight: 620;
	}

	.copy-btn {
		padding: 4px 10px;
		border: 1px solid var(--line-ui);
		border-radius: var(--radius-sm);
		background: var(--paper);
		color: var(--ink);
		font-size: var(--fs-small);
		cursor: pointer;
	}

	.copy-btn:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	.meta {
		margin-top: 16px;
		border-top: 1px solid var(--line);
	}

	.meta > div {
		padding: 9px 0;
		border-bottom: 1px solid var(--line);
	}

	.meta dt {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.meta dd {
		margin-top: 2px;
		font-size: 0.9rem;
		color: var(--ink-2);
	}

	.resume-row {
		margin-top: 16px;
	}

	.faq {
		margin-top: 24px;
	}

	.faq-title {
		color: var(--ink-3);
		padding-bottom: 8px;
		border-bottom: 1px solid var(--line);
	}

	details {
		border-bottom: 1px solid var(--line);
	}

	summary {
		padding: 12px 0;
		font-weight: 560;
		font-size: 0.9375rem;
		color: var(--ink);
		cursor: pointer;
	}

	details p {
		padding-bottom: 14px;
		font-size: 0.875rem;
		color: var(--ink-2);
		line-height: 1.58;
	}

	form {
		padding: clamp(20px, 2.5vw, 28px);
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	label {
		font-size: 0.8125rem;
		font-weight: 560;
		color: var(--ink-2);
	}

	input,
	select,
	textarea {
		width: 100%;
		padding: 10px 12px;
		background: var(--paper);
		border: 1px solid var(--line-ui);
		border-radius: var(--radius-sm);
		font-family: var(--font-sans);
		font-size: 0.9375rem;
		color: var(--ink);
	}

	input:focus,
	select:focus,
	textarea:focus {
		background: var(--surface);
		border-color: var(--accent);
	}

	.status {
		font-size: var(--fs-small);
	}

	.ok {
		color: var(--ok-ink);
	}

	.err {
		color: var(--p0-ink);
	}

	@media (min-width: 920px) {
		.grid {
			grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
			gap: 36px;
		}
	}
</style>
