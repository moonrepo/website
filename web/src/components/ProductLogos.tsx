import { heading, wordmark } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';

// Shared by the product landing pages and the homepage, which would otherwise
// pull in each landing page's module for its logo.

export function MoonLogo() {
	return (
		<div className="flex items-center gap-7">
			<img alt="" className="size-[72px]" src="/brand/moon/icon.svg" />
			<span className={cn(heading, wordmark, 'text-display-1')}>MOON</span>
		</div>
	);
}

export function ProtoLogo() {
	return (
		<div className="flex items-center gap-7">
			<img alt="" className="size-[72px]" src="/brand/proto/icon.svg" />
			<span className={cn(heading, wordmark, 'text-display-1')}>PROTO</span>
		</div>
	);
}
