<script lang="ts">
	/**
	 * Landing page — grid poster terukur dari aspensearch.com.
	 *
	 * Struktur baris (1440x900, terukur dari trace):
	 *   baris 1 (420px): [ nama, putih 720 ] [ JENDELA 3D 720 ]
	 *   baris 2 (420px): [ JENDELA 3D 720 ] [ gelap 360 | mint 360 ]
	 *   baris 3 (420px): [ JENDELA 3D 720 ] [ abu #d9d9d9 720 ]
	 *   baris 4 (585px): [ gelap 720 ] [ JENDELA 3D 720 ]
	 *
	 * Sel "jendela" sengaja transparan: kanvas fixed di belakangnya (BackdropCanvas)
	 * tembus lewat celah itu. Jadi 3D terlihat di belakang konten dan makin banyak
	 * muncul saat di-scroll — persis mekanisme referensi.
	 *
	 * Teks tetap milik Alvin. Detail CV tidak ditumpuk di sini; halaman /work dan
	 * /resume yang memuatnya, dan sel-sel di bawah ini mengarahkan ke sana.
	 */
	import { personalInfo, proofMetrics, projects, experiences } from '$lib/data/portfolio';
	import LandingSections from '$lib/components/sections/LandingSections.svelte';

	const featured = projects.slice(0, 3);
	const latest = experiences[0];
	const liveCount = proofMetrics[0]?.value ?? '3 live';
	const topMetrics = proofMetrics.slice(0, 3);
	const workList = projects;
</script>

<section class="sheet" aria-labelledby="hero-name">
	<!-- baris 1: nama + jendela 3D -->
	<div class="c name span-2">
		<h1 id="hero-name" class="monument">
			{personalInfo.name.split(' ')[0]}<br />{personalInfo.name.split(' ').slice(1).join(' ')}
		</h1>
		<p class="mono place">{personalInfo.location}</p>
	</div>
	<div class="c window span-2" aria-hidden="true"></div>

	<!-- baris 2: jendela 3D + sel gelap + sel mint -->
	<div class="c window span-2" aria-hidden="true"></div>
	<div class="c dark span-1">
		<p class="statement">
			Backend-deep product and systems engineer. {personalInfo.tagline}
		</p>
		<a class="cta mono" href="/work">
			<span>Read the case studies</span>
			<span aria-hidden="true">&#8594;</span>
		</a>
	</div>
	<div class="c accent span-1">
		<p class="statement">{personalInfo.availability}.</p>
		<ul class="systems mono">
			{#each featured as project (project.slug)}
				<li><span class="key" aria-hidden="true"></span>{project.title}</li>
			{/each}
		</ul>
	</div>

	<!-- baris 3: jendela 3D + sel abu (judul besar seperti "Search") -->
	<div class="c window span-2" aria-hidden="true"></div>
	<div class="c grey span-2">
		<p class="mono kicker">Currently</p>
		<p class="big">{latest.position.split('&')[0].trim()}</p>
		<p class="mono role">{latest.company}</p>
	</div>

	<!-- baris 4: pernyataan gelap + jendela 3D -->
	<div class="c dark statement-cell span-2">
		<p class="big inverted">
			{liveCount} in<br />production.
		</p>
		<p class="mono sub">{proofMetrics[1]?.value} sensor runs logged &middot; POME Pond 1</p>
	</div>
	<div class="c window span-2" aria-hidden="true"></div>
</section>

<section class="strip" aria-label="Sections">
	<a class="strip__item mono" href="/work"><span>01</span> Work</a>
	<a class="strip__item mono" href="/engineering"><span>02</span> Engineering</a>
	<a class="strip__item mono" href="/resume"><span>03</span> Resume</a>
	<a class="strip__item mono" href="mailto:{personalInfo.email}"><span>04</span> Contact</a>
</section>

<!--
	Sticky scroll, seperti referensi: kolom kiri (judul + metrik) menempel di
	top:60px sementara kolom kanan (daftar kerja) bergulir di bawahnya.
	Terukur dari Aspen: `sticky top-[60px]` pada sel kiri setinggi 1728px.
-->
<section class="pinned" aria-labelledby="work-head">
	<div class="pinned__left">
		<h2 id="work-head" class="pinned__title">
			Selected<br />work that<br />compounds.
		</h2>
		<dl class="pinned__metrics">
			{#each topMetrics as m (m.label)}
				<div>
					<dt class="mono">{m.label}</dt>
					<dd class="pinned__value">{m.value}</dd>
				</div>
			{/each}
		</dl>
	</div>
	<ul class="pinned__right">
		{#each workList as project (project.slug)}
			<li>
				<a href={`/work/${project.slug}`} class="pinned__row">
					<span class="mono pinned__code">{project.classification}</span>
					<span class="pinned__name">{project.title}</span>
					<span class="mono pinned__go" aria-hidden="true">&#8594;</span>
					<span class="pinned__sub">{project.subtitle}</span>
					<span class="mono pinned__meta">
						{#each project.metrics.slice(0, 2) as m (m.label)}
							<span>{m.value} &middot; {m.label}</span>
						{/each}
					</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<LandingSections />

<style>
	/*
	 * Grid poster: gap 1px berwarna ink (jadi hairline), tinggi baris terukur
	 * 420/420/420/585 pada 1440x900. Sel jendela TIDAK punya background.
	 */
	.sheet {
		display: grid;
		grid-template-columns: 1fr;
		background: transparent;
		border-bottom: 1px solid var(--rule);
	}

	.c {
		min-width: 0;
		padding: 20px;
		background: var(--paper);
	}

	/* Jendela 3D: tanpa latar, tanpa isi. Kanvas fixed terlihat menembusnya. */
	.window {
		background: transparent;
		padding: 0;
		min-height: 240px;
	}

	.name {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
	}

	.monument {
		margin: 0;
		font-size: clamp(3.6rem, 12vw, 10.9rem);
		font-weight: 400;
		line-height: 0.92;
		letter-spacing: -0.03em;
		text-transform: none;
	}

	.place,
	.kicker,
	.role,
	.sub {
		margin: 0;
		font-size: 0.75rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-2);
	}

	.dark {
		background: var(--cell-dark);
		color: #ffffff;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
	}

	.dark .statement {
		font-size: clamp(1.15rem, 1.7vw, 1.5rem);
		line-height: 1.18;
		letter-spacing: -0.01em;
		margin: 0;
	}

	.dark .sub {
		color: #b9b9b9;
	}

	.accent {
		background: var(--cell-accent);
		color: var(--ink);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
	}

	.accent .statement {
		margin: 0;
		font-size: clamp(1.05rem, 1.5vw, 1.35rem);
		line-height: 1.2;
		letter-spacing: -0.01em;
	}

	.grey {
		background: var(--grey-cell);
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 10px;
	}

	.big {
		margin: 0;
		font-size: clamp(2.2rem, 5.2vw, 4.4rem);
		font-weight: 400;
		line-height: 0.95;
		letter-spacing: -0.035em;
	}

	.big.inverted {
		color: #ffffff;
	}

	.cta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		height: 36px;
		padding: 0 12px;
		border: 1px solid #ffffff;
		color: #ffffff;
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
		white-space: nowrap;
	}

	.cta:hover {
		background: #ffffff;
		color: var(--cell-dark);
	}

	.systems {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.systems li {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.8125rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.key {
		width: 9px;
		height: 9px;
		background: var(--ink);
		flex: none;
	}

	/* strip navigasi bawah: baris tipis 4 kolom, gaya bar referensi */
	.strip {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1px;
		background: var(--rule);
		border-bottom: 1px solid var(--rule);
	}

	.strip__item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 18px 20px;
		background: var(--paper);
		color: var(--ink);
		text-decoration: none;
		font-size: 0.8125rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.strip__item span {
		color: var(--ink-3);
	}

	.strip__item:hover {
		background: var(--cell-dark);
		color: #ffffff;
	}

	/*
	 * Empat kolom 360px (= 1440/4), seperti referensi. Tiap baris punya pembagian
	 * sendiri, jadi 4 kolom lebih tepat daripada 2:
	 *   baris 1: nama 2 | 3D 2
	 *   baris 2: 3D 2 | gelap 1 | mint 1
	 *   baris 3: 3D 2 | abu 2
	 *   baris 4: gelap 2 | 3D 2
	 */
	/* ---- Sticky scroll section ---- */
	.pinned {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1px;
		/* Grey, bukan --rule (#232323): kolom sticky lebih pendek dari barisnya,
		   jadi sisa ruang menampilkan latar induk. Dengan rule, sisa itu jadi
		   blok hitam besar. Grey sesuai warna kolom kiri referensi. */
		background: var(--grey-cell);
		border-top: 1px solid var(--rule);
		border-bottom: 1px solid var(--rule);
		/* Penting: tanpa tinggi otomatis, kolom kiri tidak punya ruang menempel. */
		align-items: start;
	}

	.pinned__left {
		background: var(--grey-cell);
		padding: 20px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 36px;
		/* align-self:start wajib: tanpa ini item grid di-stretch setinggi
		   kolom kanan, sehingga `position: sticky` tidak punya ruang menempel. */
		align-self: start;
	}

	.pinned__title {
		margin: 0;
		font-size: clamp(2rem, 4.4vw, 3.6rem);
		font-weight: 400;
		line-height: 0.98;
		letter-spacing: -0.035em;
		text-transform: uppercase;
	}

	.pinned__metrics {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.pinned__metrics dt {
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.pinned__value {
		margin: 0;
		font-size: clamp(1.4rem, 2.2vw, 1.9rem);
		line-height: 1;
		letter-spacing: -0.02em;
	}

	.pinned__right {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 1px;
		background: var(--rule);
	}

	.pinned__right li {
		background: var(--paper);
	}

	.pinned__row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 10px 16px;
		padding: 52px 24px;
		text-decoration: none;
		color: var(--ink);
	}

	.pinned__code {
		grid-column: 1 / -1;
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.pinned__name {
		font-size: clamp(1.15rem, 1.8vw, 1.5rem);
		line-height: 1.15;
		letter-spacing: -0.015em;
	}

	.pinned__go {
		font-size: 1.1rem;
	}

	.pinned__sub {
		grid-column: 1 / -1;
		font-size: 0.9rem;
		line-height: 1.4;
		color: var(--ink-2);
	}

	.pinned__row:hover .pinned__sub,
	.pinned__row:hover .pinned__meta {
		color: #c9c9c9;
	}

	.pinned__meta {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin-top: 6px;
		font-size: 0.7rem;
		letter-spacing: 0.02em;
		color: var(--ink-3);
	}

	.pinned__row:hover {
		background: var(--cell-dark);
		color: #ffffff;
	}

	.pinned__row:hover .pinned__code {
		color: #b9b9b9;
	}

	@media (min-width: 900px) {
		.pinned {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
		}

		/* Tinggi dari ISI: 8 baris proyek, padding besar. Itu sekaligus memberi
		   ruang menempel untuk kolom kiri (tanpa min-height palsu). */
		.pinned {
			align-items: start;
		}

		/* Inti sticky scroll: kolom kiri menempel, kolom kanan bergulir. */
		/* Tinggi alami, bukan 100svh: supaya sticky benar-benar menempel
		   selama kolom kanan bergulir. */
		.pinned__left {
			position: sticky;
			top: var(--topbar-h);
			align-self: start;
		}

		.pinned__right li {
			display: flex;
		}

		.pinned__row {
			width: 100%;
			align-content: center;
		}
	}

	@media (min-width: 900px) {
		.sheet {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			/* Tinggi baris terukur dari referensi 1440x900: 420/420/420/585 px.
			   Dihitung terhadap 100svh PENUH (bukan dikurangi topbar), karena
			   referensi mengukur 420 dari viewport 900. Memakai (100svh - 61)
			   menghasilkan 392px dan membuat pita 3D salah skala. */
			grid-template-rows:
				calc(100svh * 0.46667)
				calc(100svh * 0.46667)
				calc(100svh * 0.46667)
				calc(100svh * 0.65);
		}

		.span-2 {
			grid-column: span 2;
		}

		.span-1 {
			grid-column: span 1;
		}

		.strip {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
