import { Footer } from '@titon/ui/layout/Footer';
import { Hatch } from '@titon/ui/layout/Frame';
import { footerProps } from '@/lib/site';

/** The site footer, for full-width layouts outside the design's frame. */
export function SiteFooter() {
	return (
		<div className="overflow-x-clip font-sans">
			<Hatch label="End of sheet" />
			<Footer {...footerProps} />
		</div>
	);
}
