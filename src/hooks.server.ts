import { redirect, type Handle } from '@sveltejs/kit';

const STATIC_ASSET = /^\/(fonts|images)\/|^\/(favicon\.svg|apple-touch-icon\.png)$/;
const CANONICAL_ORIGIN = 'https://alvnvnc.site';
const ALLOWED_PUBLIC_HOSTS = new Set(['alvnvnc.site', 'www.alvnvnc.site', 'portofolio.pavernor.tech']);

function visitorScheme(headers: Headers): string | null {
	const visitor = headers.get('cf-visitor');
	if (!visitor) return null;
	try {
		return JSON.parse(visitor)?.scheme ?? null;
	} catch {
		return null;
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	const forwardedHost = event.request.headers.get('x-forwarded-host')?.split(',')[0]?.trim().toLowerCase();

	if (visitorScheme(event.request.headers) === 'http') {
		const targetOrigin =
			forwardedHost && ALLOWED_PUBLIC_HOSTS.has(forwardedHost) && forwardedHost !== 'www.alvnvnc.site'
				? `https://${forwardedHost}`
				: CANONICAL_ORIGIN;
		redirect(301, `${targetOrigin}${event.url.pathname}${event.url.search}`);
	}

	const response = await resolve(event);

	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('x-frame-options', 'DENY');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
	response.headers.set('cross-origin-opener-policy', 'same-origin');

	if (forwardedHost === 'portofolio.pavernor.tech') {
		response.headers.set('x-robots-tag', 'noindex, follow');
	}

	if (STATIC_ASSET.test(event.url.pathname)) {
		response.headers.set('cache-control', 'public, max-age=2592000, stale-while-revalidate=604800');
	}

	return response;
};
