import { SITE_URL } from '@/lib/meta';

// A `G-` ID only allows tags provided by Google, while a `GTM-` ID allows any,
// including custom scripts
const GOOGLE_TAG_ID = 'G-DX53VCMWKJ';

/**
 * Loads Google Tag Manager on the live site, but not on localhost or previews.
 * Google Analytics is a tag in its container, so isn't configured here. Page
 * changes aren't reported either, as "enhanced measurement" is enabled for the
 * property, which tracks them through the browser's history.
 *
 * Tag Manager starts with the `js` command, as suggested by Google. There's no
 * `config` command, as that's for Google Analytics.
 *
 * The router runs this again on the client, so it only loads once.
 */
export const ANALYTICS_SCRIPT = `
if (location.hostname === '${new URL(SITE_URL).hostname}' && !window.gtag) {
	window.dataLayer = window.dataLayer || [];
	window.gtag = function () { dataLayer.push(arguments); };
	gtag('js', new Date());

	const script = document.createElement('script');
	script.async = true;
	script.src = 'https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_ID}';
	document.head.append(script);
}
`;
