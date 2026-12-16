import { SITE_URL } from '@/lib/meta';

const GOOGLE_ANALYTICS_ID = 'G-LB233GTZD3';

/**
 * Loads Google Analytics on the live site, but not on localhost or previews.
 * Page changes aren't reported here, as "enhanced measurement" is enabled for
 * the property, which tracks them through the browser's history.
 *
 * The router runs this again on the client, so it only loads once.
 */
export const ANALYTICS_SCRIPT = `
if (location.hostname === '${new URL(SITE_URL).hostname}' && !window.gtag) {
	window.dataLayer = window.dataLayer || [];
	window.gtag = function () { dataLayer.push(arguments); };
	gtag('js', new Date());
	gtag('config', '${GOOGLE_ANALYTICS_ID}');

	const script = document.createElement('script');
	script.async = true;
	script.src = 'https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}';
	document.head.append(script);
}
`;
