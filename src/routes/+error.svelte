<script lang="ts">
	import { page } from '$app/state';
	import Action from '$lib/components/ui/Action.svelte';
</script>

<svelte:head>
	<title>Error {page.status} — Alvin Vincent</title>
	<meta name="robots" content="noindex, follow" />
</svelte:head>

<section class="error-page">
	<div class="sheet inner">
		<div class="panel card">
			<p class="kicker mono code-line">HTTP {String(page.status).padStart(3, '0')}</p>
			<h1 class="display title">Route not present in this build</h1>
			<p class="lead message">
				{page.error?.message ?? 'The requested route does not exist on this server.'}
			</p>
			<div class="actions">
				<Action href="/" variant="primary">Back to home</Action>
				<Action href="/work" variant="secondary">Browse work index</Action>
			</div>
		</div>
	</div>
</section>

<style>
	.error-page {
		padding-top: calc(var(--topbar-h) + 56px);
		padding-bottom: 84px;
	}

	.inner {
		display: flex;
		justify-content: center;
	}

	.card {
		width: min(100%, 620px);
		padding: clamp(28px, 5vw, 44px);
	}

	.code-line {
		color: var(--p0-ink);
		margin-bottom: 12px;
	}

	.title {
		font-size: clamp(1.85rem, 4vw, 2.7rem);
		color: var(--ink);
	}

	.message {
		margin-top: 12px;
	}

	.actions {
		margin-top: 26px;
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
</style>
