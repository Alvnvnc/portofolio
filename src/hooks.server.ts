import { redirect, type Handle } from '@sveltejs/kit';

const STATIC_ASSET = /^\/(fonts|images)\/|^\/(favicon\.svg|apple-touch-icon\.png)$/;

// Origin di belakang Cloudflare Tunnel: pengunjung selalu TLS di edge, lalu
// cloudflared -> Traefik -> container lewat HTTP biasa. Jadi
// `event.url.protocol` selalu "http" dan tidak bisa dipakai. Cloudflare
// menitipkan skema asli pengunjung di header `cf-visitor`, dan host publik di
// `x-forwarded-host` (event.url.host berisi alamat loopback Traefik).
function visitorScheme(headers: Headers): string | null {
	const visitor = headers.get('cf-visitor');
	if (!visitor) return null; // akses langsung ke origin: jangan tebak, jangan redirect
	try {
		return JSON.parse(visitor)?.scheme ?? null;
	} catch {
		return null;
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	if (visitorScheme(event.request.headers) === 'http') {
		const host = event.request.headers.get('x-forwarded-host') ?? event.url.host;
		const target = `https://${host}${event.url.pathname}${event.url.search}`;
		redirect(301, target);
	}

	const response = await resolve(event);

	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');

	if (STATIC_ASSET.test(event.url.pathname)) {
		response.headers.set('cache-control', 'public, max-age=2592000, stale-while-revalidate=604800');
	}

	return response;
};
