<script lang="ts">
	/**
	 * Section-section lanjutan landing page, mengikuti peta halaman referensi
	 * (aspensearch.com, 1440x900, tinggi total 10.848px):
	 *
	 *   hero band 1845 · intro 979 · metrics 1000 · standards 1728
	 *   who-we-are 1426 · roles 1181 · team 749 · closing 1380 · footer 840
	 *
	 * Pola grid, token warna, dan pembagian kolom mengikuti hasil ukur yang
	 * sama dengan hero: hairline 1px berwarna ink, sel solid atau transparan
	 * (transparan = jendela ke kanvas 3D di belakang).
	 */
	import {
		engineeringContracts,
		verificationStages,
		auditFindings,
		experiences,
		services,
		projects,
		proofMetrics,
		skillGroups,
		education,
		credentials,
		personalInfo
	} from '$lib/data/portfolio';

	const intro = proofMetrics.slice(0, 2);
	const bigMetrics = proofMetrics.slice(0, 3);
	const testimonialSource = projects[0];
	const roles = experiences;
	const topServices = services.slice(0, 3);
	const contracts = engineeringContracts;
	const stages = verificationStages;
	const findings = auditFindings;
	const skills = skillGroups;
	const educationList = education;
	const creds = credentials;
</script>

<!-- ============ INTRO (979px): pernyataan panjang, 2 kolom ============ -->
<section class="band intro" aria-labelledby="intro-head">
	<div class="c solid">
		<h2 id="intro-head" class="mono kicker">Approach</h2>
		<p class="lede">
			{personalInfo.tagline}
		</p>
		<ol class="principles">
			<li>
				<span class="principle-title">Boundaries before features</span>
				<span class="mono principle-body">
					Layer direction is fixed and tested first, so later features cannot quietly
					couple the domain to HTTP or the ORM.
				</span>
			</li>
			<li>
				<span class="principle-title">Reversible by default</span>
				<span class="mono principle-body">
					Migrations, rollouts, and schema changes ship with a tested undo path. If it
					cannot be undone, it is not ready.
				</span>
			</li>
			<li>
				<span class="principle-title">Measure on real data</span>
				<span class="mono principle-body">
					Gates run against a real PostgreSQL instance, not mocks. Numbers on this site
					come from systems still serving traffic.
				</span>
			</li>
			<li>
				<span class="principle-title">One slice per change</span>
				<span class="mono principle-body">
					Small, reviewable units with their own tests. Large batches hide defects that
					surface only under production load.
				</span>
			</li>
		</ol>

		<!-- Bukti bahwa prinsip di atas dipakai: defect nyata yang tertangkap
		     sebelum rilis. Ini mengisi ruang yang tersisa tanpa mengarang. -->
		<p class="mono kicker" style="margin-top:32px">Caught before release</p>
		<ul class="caught">
			{#each findings.slice(0, 3) as f (f.id)}
				<li>
					<span class="mono caught-sev">{f.severity}</span>
					<span class="caught-title">{f.title}</span>
					<span class="mono caught-sys">{f.system}</span>
				</li>
			{/each}
		</ul>
		<a class="inline-link mono" href="/engineering">See all audit findings &#8594;</a>

		<p class="mono kicker" style="margin-top:32px">Out of scope by design</p>
		<ul class="scope-out">
			<li class="mono">No feature merged without a test that would have caught its absence.</li>
			<li class="mono">No migration without a tested reverse path.</li>
			<li class="mono">No release without a runbook someone else can follow.</li>
			<li class="mono">No claim on this site without a system still serving traffic.</li>
		</ul>
	</div>
	<div class="c grey">
		<p class="mono kicker">Stack</p>
		<ul class="skill-list">
			{#each skills as group (group.title)}
				<li>
					<span class="skill-title">{group.title}</span>
					<span class="mono skill-note">{group.note}</span>
					<ul class="skill-items">
						{#each group.items as item (item)}
							<li class="mono">{item}</li>
						{/each}
					</ul>
				</li>
			{/each}
		</ul>
	</div>
	<div class="c solid">
		<p class="body-copy">
			I build systems where the boundary between layers is enforced by tests, not by
			convention. Go backends with explicit repository contracts, PostgreSQL schemas with
			reversible migrations, and release pipelines that run real-database integration checks
			before anything reaches production. The work below is measured, not described: every
			number comes from a system that is still running.
		</p>
		<ul class="facts">
			{#each intro as m (m.label)}
				<li>
					<span class="mono fact-label">{m.label}</span>
					<span class="fact-value">{m.value}</span>
				</li>
			{/each}
		</ul>
	</div>
</section>

<!-- ============ METRICS (1000px): angka besar + sel mint ============ -->
<section class="band metrics" aria-labelledby="metrics-head">
	<div class="c window" aria-hidden="true"></div>
	<div class="c solid">
		<h2 id="metrics-head" class="mono kicker">Verified</h2>
		<p class="metric-note">
			Numbers below come from live systems, checked on
			<span class="mono">{personalInfo.lastVerified}</span>. Nothing here is projected or
			estimated.
		</p>
		<ul class="metric-roles">
			{#each ['Backend', 'Release', 'IoT'] as role (role)}
				<li class="mono">{role}</li>
			{/each}
		</ul>
		<dl class="verify-scope mono">
			<div><dt>Source</dt><dd>Live systems</dd></div>
			<div><dt>Method</dt><dd>Real-DB gates</dd></div>
			<div><dt>Checked</dt><dd>{personalInfo.lastVerified}</dd></div>
		</dl>
	</div>
	<div class="c accent">
		<p class="mono kicker">How each number is produced</p>
		<ol class="proof-chain">
			{#each stages.slice(0, 3) as stage, i (stage.title)}
				<li>
					<span class="mono chain-idx">{String(i + 1).padStart(2, '0')}</span>
					<span class="chain-title">{stage.title}</span>
					<span class="mono chain-gate">{stage.gate}</span>
				</li>
			{/each}
		</ol>
	</div>
	<div class="c solid">
		<p class="mono kicker">Failures found before release</p>
		<ul class="findings">
			{#each findings as f (f.title)}
				<li>
					<span class="finding-title">{f.title}</span>
					<span class="mono finding-impact">{f.risk}</span>
				</li>
			{/each}
		</ul>
	</div>
	<div class="c grey">
		<p class="mono kicker">Last verified</p>
		<p class="mono stamp">{personalInfo.lastVerified}</p>

		<p class="mono kicker" style="margin-top:28px">Education</p>
		{#each educationList as ed (ed.institution)}
			<div class="edu-block">
				<p class="edu">{ed.degree}</p>
				<p class="mono edu-meta">{ed.institution} &middot; {ed.field}</p>
				<p class="mono edu-meta">{ed.period.start} – {ed.period.end}{ed.gpa ? ` · GPA ${ed.gpa}` : ''}</p>
			</div>
		{/each}

		<p class="mono kicker" style="margin-top:28px">Credentials</p>
		<ul class="creds compact">
			{#each creds as c (c.label)}
				<li>
					<span class="mono cred-label">{c.label}</span>
					<span class="cred-value">{c.value}</span>
				</li>
			{/each}
		</ul>

		<p class="mono kicker" style="margin-top:28px">Based in</p>
		<p class="edu">{personalInfo.location}</p>
		<p class="mono edu-meta">Origin: {personalInfo.origin} &middot; Languages: Indonesian (native), English (professional)</p>
	</div>
</section>

<!-- ============ STANDARDS: kolom kiri sticky, kontrak engineering bergulir ============ -->
<section class="band standards" aria-labelledby="std-head">
	<div class="c grey sticky-left">
		<h2 id="std-head" class="big-title">Standards<br />enforced<br />by CI.</h2>
		<p class="mono note">
			<span class="note-count">{contracts.length}</span> contracts that fail the build, not
			the reviewer. Each one exists because a real defect got through without it.
		</p>
		<dl class="std-facts mono">
			<div><dt>Enforced in</dt><dd>CI gate</dd></div>
			<div><dt>Verified by</dt><dd>{stages.length} stages</dd></div>
			<div><dt>Findings</dt><dd>{findings.length} caught</dd></div>
		</dl>
	</div>
	<ol class="scroll-right contracts-list">
		{#each contracts as item, i (item.id)}
			<li>
				<div class="contract-row">
					<span class="mono contract-idx">{String(i + 1).padStart(2, '0')}</span>
					<span class="contract-name">{item.title}</span>
					<span class="contract-rule">{item.rule}</span>
					<span class="mono contract-why">{item.why}</span>
				</div>
			</li>
		{/each}
	</ol>
</section>

<!-- ============ WHO WE ARE (1426px): quote besar di sel gelap ============ -->
<section class="band who" aria-labelledby="who-head">
	<div class="c solid">
		<h2 id="who-head" class="mono kicker">How I work</h2>
		<p class="statement">
			Architecture decisions are cheap to make and expensive to reverse. So I make the
			reversible ones first, measure them, and only then commit to the shape of the system.
		</p>
	</div>
	<div class="c window" aria-hidden="true"></div>
	<div class="c dark">
		<p class="quote">
			&ldquo;{testimonialSource?.ownershipNote ?? personalInfo.tagline}&rdquo;
		</p>
		<p class="mono quote-by">{personalInfo.name} &middot; {personalInfo.location}</p>
	</div>
	<div class="c solid">
		<p class="mono kicker">Verification pipeline</p>
		<ol class="pipeline">
			{#each stages as stage, i (stage.title)}
				<li>
					<span class="mono pipe-idx">{String(i + 1).padStart(2, '0')}</span>
					<span class="pipe-title">{stage.title}</span>
					<span class="mono pipe-detail">{stage.gate}</span>
				</li>
			{/each}
		</ol>
	</div>
	<div class="c grey">
		<p class="mono kicker">Credentials &amp; education</p>
		<ul class="creds">
			{#each creds as c (c.label)}
				<li>
					<span class="mono cred-label">{c.label}</span>
					<span class="cred-value">{c.value}</span>
					<span class="mono cred-meta">{c.detail}</span>
				</li>
			{/each}
			{#each educationList as ed (ed.institution)}
				<li>
					<span class="mono cred-label">{ed.period.start} – {ed.period.end}</span>
					<span class="cred-value">{ed.degree}</span>
					<span class="mono cred-meta">{ed.institution} · {ed.field}</span>
				</li>
			{/each}
		</ul>
	</div>
</section>

<!-- ============ ROLES (1181px): tiga kolom peran ============ -->
<section class="band roles" aria-labelledby="roles-head">
	<div class="c solid">
		<h2 id="roles-head" class="big-title">Where I have<br />done the work.</h2>
	</div>
	{#each roles as role (role.id)}
		<div class="c role-cell">
			<p class="mono kicker">{role.period.start} &ndash; {role.period.end}</p>
			<p class="role-title">{role.position}</p>
			<p class="mono role-org">{role.company}</p>
			<ul class="role-points">
				{#each role.achievements as point (point)}
					<li>{point}</li>
				{/each}
			</ul>
		</div>
	{/each}
	<div class="c dark role-cta">
		<p class="mono kicker">Full history</p>
		<p class="role-title">Every role, every contract, in one document.</p>
		<ul class="role-cta-skills">
			{#each skills as g (g.title)}
				<li>
					<span class="mono rcs-title">{g.title}</span>
					<span class="mono rcs-count">{g.items.length} items</span>
				</li>
			{/each}
		</ul>
		<ul class="role-cta-list">
			{#each roles as r (r.id)}
				<li class="mono">{r.period.start}–{r.period.end} · {r.position}</li>
			{/each}
		</ul>
		<a class="cta mono" href="/resume">
			<span>Open the resume</span>
			<span aria-hidden="true">&#8594;</span>
		</a>
	</div>
</section>

<!-- ============ TEAM / SERVICES (749px) ============ -->
<section class="band team" aria-labelledby="team-head">
	<div class="c solid">
		<h2 id="team-head" class="mono kicker">What I take on</h2>
		<div class="team-list">
			{#each topServices as service (service.id)}
				<a class="team-row" href={`/services/${service.id}`}>
					<span class="mono team-code">{service.code}</span>
					<span class="team-name">{service.title}</span>
					<span class="mono team-go" aria-hidden="true">&#8594;</span>
				</a>
			{/each}
		</div>
	</div>
	<div class="c window" aria-hidden="true"></div>
	<div class="c grey">
		<h3 class="big-title small">Small scope.<br />High signal.</h3>
		<p class="mono note">
			One slice per pull request, verified against a real database before it ships.
		</p>
		<ul class="stages">
			{#each stages as stage (stage.title)}
				<li><span class="mono">{stage.title}</span></li>
			{/each}
		</ul>
		<p class="mono kicker" style="margin-top:32px">Credentials</p>
		<ul class="creds">
			{#each creds as c (c.label)}
				<li><span class="mono">{c.label}</span><span class="mono cred-meta">{c.value}</span></li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.band {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1px;
		/* WAJIB transparan. Dengan `var(--rule)` (#232323), sel .window yang
		   transparan menampilkan latar gelap band, bukan kanvas 3D di belakang —
		   itu yang membuat jendela tampak kotak hitam. */
		background: transparent;
		border-bottom: 1px solid var(--rule);
		align-items: stretch;
	}

	.c {
		min-width: 0;
		padding: 20px;
		background: var(--paper);
	}

	.window {
		background: transparent;
		padding: 0;
		min-height: 200px;
	}

	.solid {
		background: var(--paper);
	}

	.dark {
		background: var(--cell-dark);
		color: #ffffff;
	}

	.accent {
		background: var(--cell-accent);
		color: var(--ink);
	}

	.grey {
		background: var(--grey-cell);
	}

	.kicker {
		margin: 0 0 14px;
		font-size: var(--fs-meta);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.dark .kicker {
		color: #b9b9b9;
	}

	.lede {
		margin: 0;
		font-size: clamp(1.35rem, 2.6vw, 2.1rem);
		line-height: 1.1;
		letter-spacing: -0.025em;
	}

	.principles {
		margin: 28px 0 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.scope-out {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 9px;
	}

	.scope-out li {
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-2);
		padding-left: 14px;
		position: relative;
	}

	.scope-out li::before {
		content: '—';
		position: absolute;
		left: 0;
		color: var(--ink-3);
	}

	.caught {
		margin: 0 0 16px;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.caught li {
		display: grid;
		grid-template-columns: 46px 1fr;
		gap: 3px 10px;
		border-top: 1px solid var(--rule);
		padding-top: 9px;
	}

	.caught-sev {
		font-size: var(--fs-label);
		letter-spacing: 0.08em;
		color: var(--ink-3);
	}

	.caught-title {
		font-size: 0.92rem;
		line-height: 1.3;
	}

	.caught-sys {
		grid-column: 2;
		font-size: var(--fs-label);
		color: var(--ink-3);
	}

	.inline-link {
		font-size: var(--fs-meta);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink);
		text-decoration: none;
		border-bottom: 1px solid var(--ink);
		align-self: flex-start;
	}

	.principles li {
		display: flex;
		flex-direction: column;
		gap: 5px;
		border-top: 1px solid var(--rule);
		padding-top: 12px;
	}

	.principle-title {
		font-size: 1rem;
		letter-spacing: -0.01em;
	}

	.principle-body {
		font-size: var(--fs-meta);
		line-height: 1.55;
		color: var(--ink-3);
		max-width: 46ch;
	}

	.body-copy {
		margin: 0;
		max-width: 62ch;
		font-size: 1.0625rem;
		line-height: 1.5;
		color: var(--ink-2);
	}

	.facts {
		margin: 28px 0 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 28px;
	}

	.facts li {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.fact-label {
		font-size: var(--fs-meta);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.fact-value {
		font-size: 1.5rem;
		line-height: 1;
		letter-spacing: -0.02em;
	}

	.proof-chain {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.proof-chain li {
		display: grid;
		grid-template-columns: 30px 1fr;
		gap: 4px 10px;
		border-top: 1px solid rgba(35, 35, 35, 0.3);
		padding-top: 10px;
	}

	.chain-idx {
		font-size: var(--fs-meta);
		color: var(--ink-2);
	}

	.chain-title {
		font-size: 1rem;
		letter-spacing: -0.01em;
	}

	.chain-gate {
		grid-column: 2;
		font-size: var(--fs-label);
		line-height: 1.5;
		color: var(--ink-2);
	}

	.metric-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 22px;
	}

	.metric-list li {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.metric-list span {
		font-size: var(--fs-meta);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-2);
	}

	.metric-list strong {
		font-size: clamp(2rem, 4.4vw, 3.4rem);
		font-weight: 400;
		line-height: 0.95;
		letter-spacing: -0.035em;
	}

	.stamp {
		margin: 0;
		font-size: 1.1rem;
	}

	.big-title {
		margin: 0;
		font-size: clamp(2rem, 5vw, 4rem);
		font-weight: 400;
		line-height: 0.95;
		letter-spacing: -0.04em;
		text-transform: uppercase;
	}

	.big-title.small {
		font-size: clamp(1.6rem, 3vw, 2.4rem);
	}

	.note {
		margin: 20px 0 0;
		max-width: 44ch;
		font-size: 0.8125rem;
		line-height: 1.5;
		letter-spacing: 0.01em;
		color: var(--ink-2);
	}

	.scroll-right {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 1px;
		background: var(--rule);
	}

	.scroll-right li {
		background: var(--paper);
	}

	.client-row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 6px 16px;
		padding: 28px 20px;
		text-decoration: none;
		color: var(--ink);
	}

	.client-code {
		grid-column: 1 / -1;
		font-size: var(--fs-meta);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.client-name {
		font-size: clamp(1.25rem, 2vw, 1.7rem);
		line-height: 1.1;
		letter-spacing: -0.02em;
	}

	.client-sub {
		grid-column: 1 / -1;
		font-size: 0.95rem;
		line-height: 1.4;
		color: var(--ink-2);
	}

	.client-go {
		font-size: 1.2rem;
	}

	.client-row:hover {
		background: var(--cell-dark);
		color: #ffffff;
	}

	.client-row:hover .client-sub,
	.client-row:hover .client-code {
		color: #c9c9c9;
	}

	.statement {
		margin: 0;
		font-size: clamp(1.25rem, 2vw, 1.75rem);
		line-height: 1.2;
		letter-spacing: -0.02em;
	}

	.quote {
		margin: 0;
		font-size: clamp(1.3rem, 2.2vw, 1.9rem);
		line-height: 1.24;
		letter-spacing: -0.02em;
	}

	.quote-by {
		margin: 20px 0 0;
		font-size: var(--fs-small);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #b9b9b9;
	}

	.contracts {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: 1fr;
		gap: 20px;
	}

	.contracts li {
		display: flex;
		flex-direction: column;
		gap: 6px;
		border-top: 1px solid var(--rule);
		padding-top: 12px;
	}

	.contract-title {
		font-size: 1.05rem;
		letter-spacing: -0.01em;
	}

	.contract-rule {
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
	}

	.role-cell {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.role-title {
		margin: 0;
		font-size: clamp(1.15rem, 1.7vw, 1.45rem);
		line-height: 1.12;
		letter-spacing: -0.02em;
	}

	.role-org {
		margin: 0;
		font-size: var(--fs-meta);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.role-points {
		margin: 8px 0 0;
		padding-left: 16px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--ink-2);
	}

	.team-list {
		display: flex;
		flex-direction: column;
		gap: 1px;
		background: var(--rule);
		margin-top: 8px;
	}

	.team-row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 4px 12px;
		padding: 16px 0;
		background: var(--paper);
		text-decoration: none;
		color: var(--ink);
	}

	.team-code {
		grid-column: 1 / -1;
		font-size: var(--fs-label);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.team-name {
		font-size: 1.05rem;
		letter-spacing: -0.01em;
	}

	.team-go {
		font-size: 1rem;
	}

	.stages {
		margin: 20px 0 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
	}

	.stages li span {
		font-size: var(--fs-meta);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-2);
	}

	.metric-note {
		margin: 14px 0 0;
		max-width: 32ch;
		font-size: 0.9rem;
		line-height: 1.45;
		color: var(--ink-2);
	}

	.metric-roles {
		margin: 20px 0 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.verify-scope {
		margin: 20px 0 0;
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.verify-scope div {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		border-top: 1px solid var(--rule);
		padding-top: 5px;
	}

	.verify-scope dt {
		font-size: var(--fs-label);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.verify-scope dd {
		margin: 0;
		font-size: var(--fs-label);
	}

	.metric-roles li {
		border: 1px solid var(--rule);
		padding: 4px 10px;
		font-size: var(--fs-label);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.role-cta-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.role-cta-list li {
		font-size: var(--fs-label);
		line-height: 1.4;
		color: #b9b9b9;
	}

	.skill-list,
	.findings,
	.creds {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.skill-list li,
	.findings li,
	.creds li {
		display: flex;
		flex-direction: column;
		gap: 4px;
		border-top: 1px solid var(--rule);
		padding-top: 10px;
	}

	.skill-title,
	.finding-title {
		font-size: 1rem;
		letter-spacing: -0.01em;
	}

	.skill-note {
		display: block;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
		margin-bottom: 8px;
	}

	.skill-items {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}

	.skill-items li {
		font-size: var(--fs-meta);
		line-height: 1.45;
		color: var(--ink-2);
	}

	.finding-impact,
	.cred-meta {
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
	}

	.edu {
		margin: 0 0 10px;
		font-size: 0.95rem;
		line-height: 1.3;
	}

	.edu .mono {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.note-count {
		font-weight: 600;
		color: var(--ink);
	}

	.std-facts {
		margin: 22px 0 0;
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.std-facts div {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		border-top: 1px solid var(--rule);
		padding-top: 5px;
	}

	.std-facts dt {
		font-size: var(--fs-label);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.std-facts dd {
		margin: 0;
		font-size: var(--fs-label);
	}

	.contracts-list {
		background: var(--rule);
		padding: 0;
		margin: 0;
		list-style: none;
	}

	.contracts-list li {
		background: var(--paper);
	}

	.contract-row {
		display: grid;
		grid-template-columns: 48px 1fr;
		gap: 8px 16px;
		padding: 34px 24px;
	}

	.contract-idx {
		font-size: var(--fs-small);
		color: var(--ink-3);
	}

	.contract-name {
		font-size: clamp(1.05rem, 1.6vw, 1.35rem);
		line-height: 1.2;
		letter-spacing: -0.015em;
	}

	.contract-rule {
		grid-column: 2;
		font-size: 0.9rem;
		line-height: 1.45;
		color: var(--ink-2);
		max-width: 52ch;
	}

	.contract-why {
		grid-column: 2;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
		max-width: 58ch;
		padding-top: 6px;
		border-top: 1px solid rgba(35, 35, 35, 0.15);
	}

	.pipeline {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.pipeline li {
		display: grid;
		grid-template-columns: 36px 1fr;
		gap: 4px 12px;
		border-top: 1px solid var(--rule);
		padding-top: 10px;
	}

	.pipe-idx {
		font-size: var(--fs-meta);
		color: var(--ink-3);
	}

	.pipe-title {
		font-size: 1rem;
		letter-spacing: -0.01em;
	}

	.pipe-detail {
		grid-column: 2;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--ink-3);
	}

	.edu-block {
		margin-bottom: 14px;
	}

	.edu-meta {
		margin: 2px 0 0;
		font-size: var(--fs-label);
		line-height: 1.45;
		color: var(--ink-3);
	}

	.creds.compact {
		gap: 10px;
	}

	.role-cta-skills {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 7px;
	}

	.role-cta-skills li {
		display: flex;
		justify-content: space-between;
		gap: 10px;
		border-top: 1px solid #4a4a4a;
		padding-top: 6px;
	}

	.rcs-title {
		font-size: var(--fs-label);
		letter-spacing: 0.02em;
		color: #ffffff;
	}

	.rcs-count {
		font-size: var(--fs-label);
		color: #a5a5a5;
		white-space: nowrap;
	}

	.creds li {
		border-top: 1px solid var(--rule);
		padding-top: 10px;
	}

	.cred-label {
		display: block;
		font-size: var(--fs-label);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.cred-value {
		display: block;
		font-size: 1rem;
		line-height: 1.3;
		letter-spacing: -0.01em;
		margin-top: 2px;
	}

	.creds .cred-meta {
		display: block;
		font-size: var(--fs-meta);
		line-height: 1.45;
		color: var(--ink-3);
		margin-top: 2px;
	}

	.role-cta {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
	}

	.role-cta .role-title {
		color: #ffffff;
	}

	.role-cta .cta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 36px;
		padding: 0 12px;
		border: 1px solid #ffffff;
		color: #ffffff;
		font-size: var(--fs-meta);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
	}

	.role-cta .cta:hover {
		background: #ffffff;
		color: var(--cell-dark);
	}

	@media (min-width: 900px) {
		.band {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			/* `auto`, BUKAN minmax(0,1fr): 1fr memaksa semua baris sama tinggi,
			   sehingga sel yang isinya sedikit melar jadi ruang kosong raksasa.
			   Tinggi harus mengikuti isi. */
			grid-auto-rows: auto;
		}

		/* Penempatan eksplisit: setiap band mengisi penuh 4 kolom, tanpa slot hampa. */
		.intro > :nth-child(1) {
			grid-column: 1 / 3;
		}
		.intro > :nth-child(2) {
			grid-column: 3 / 5;
		}
		.intro > :nth-child(3) {
			grid-column: 1 / 5;
		}

		.metrics > :nth-child(1) {
			grid-column: 1 / 2;
		}
		.metrics > :nth-child(2) {
			grid-column: 2 / 3;
		}
		.metrics > :nth-child(3) {
			grid-column: 3 / 5;
		}
		.metrics > :nth-child(4) {
			grid-column: 1 / 3;
		}
		.metrics > :nth-child(5) {
			grid-column: 3 / 5;
		}

		.who > :nth-child(1) {
			grid-column: 1 / 3;
		}
		.who > :nth-child(2) {
			grid-column: 3 / 5;
		}
		.who > :nth-child(3) {
			grid-column: 1 / 5;
		}
		.who > :nth-child(4) {
			grid-column: 1 / 3;
		}
		.who > :nth-child(5) {
			grid-column: 3 / 5;
		}

		.roles > :nth-child(1) {
			grid-column: 1 / 5;
		}
		.roles > :nth-child(2) {
			grid-column: 1 / 3;
		}
		.roles > :nth-child(3) {
			grid-column: 3 / 5;
		}
		.roles > :nth-child(4) {
			grid-column: 1 / 3;
		}
		.roles > :nth-child(5) {
			grid-column: 3 / 5;
		}

		.team > :nth-child(1) {
			grid-column: 1 / 3;
		}
		.team > :nth-child(2) {
			grid-column: 3 / 5;
		}
		.team > :nth-child(3) {
			grid-column: 1 / 5;
		}

		.standards > :nth-child(1) {
			grid-column: 1 / 3;
		}
		.standards > :nth-child(2) {
			grid-column: 3 / 5;
		}

		.span-1 {
			grid-column: span 1;
		}

		.span-2 {
			grid-column: span 2;
		}

		.span-4 {
			grid-column: span 4;
		}

		/* sticky scroll: kolom kiri menempel, kanan bergulir (pola referensi) */
		/* WAJIB: tinggi band harus jauh lebih besar dari elemen sticky-nya.
		   Sebelumnya band 840px sementara sticky 839px, jadi tidak ada ruang
		   untuk menempel dan kolom kiri ikut tergulir (sticky mati). */
		/* Tinggi datang dari ISI (12 baris kontrak), bukan min-height palsu.
		   Padding baris yang membuat kolom kanan cukup panjang untuk sticky. */
		.standards {
			align-items: start;
			/* Kolom kiri sticky lebih pendek dari baris; beri latar grey supaya
			   sisa ruang tidak menampilkan kanvas gelap. */
			background-image: linear-gradient(
				to right,
				var(--grey-cell) 0,
				var(--grey-cell) calc(50% - 0.5px),
				transparent calc(50% - 0.5px),
				transparent 100%
			);
		}

		/* Jangan paksa 100svh: tinggi alami lebih pendek dari induknya, jadi
		   sticky punya ruang menempel sepanjang kolom kanan bergulir. Memaksa
		   100svh membuat elemen hampir setinggi induk -> sticky mati. */
		.sticky-left {
			position: sticky;
			top: var(--topbar-h);
			align-self: start;
			display: flex;
			flex-direction: column;
			justify-content: flex-start;
			gap: 28px;
		}





		.contracts {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
