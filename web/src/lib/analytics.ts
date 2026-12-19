import { SITE_URL } from '@/lib/meta';

const GOOGLE_TAG_MANAGER_ID = 'GTM-PCBNRP4V';

/**
 * Loads Google Tag Manager on the live site, but not on localhost or previews.
 * Google Analytics is a tag in its container, so isn't configured here. Page
 * changes aren't reported either, as "enhanced measurement" is enabled for the
 * property, which tracks them through the browser's history.
 *
 * The `gtm.js` event is required, as page view triggers wait for it.
 *
 * The router runs this again on the client, so it only loads once.
 */
export const ANALYTICS_SCRIPT = `
if (location.hostname === '${new URL(SITE_URL).hostname}' && !window.dataLayer) {
	window.dataLayer = [{ 'gtm.start': Date.now(), event: 'gtm.js' }];

	const script = document.createElement('script');
	script.async = true;
	script.src = 'https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_MANAGER_ID}';
	document.head.append(script);
}
`;
