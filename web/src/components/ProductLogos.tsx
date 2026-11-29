import { heading, wordmark } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';
import { Sparkle } from 'lucide-react';

// Shared by the product landing pages and the homepage, which would otherwise
// pull in each landing page's module for its logo.

export function MoonLogo() {
	return (
		<div className="flex items-center gap-7">
			<span className="relative size-[72px]">
				<span className="absolute bottom-0 left-0 size-16 rounded-full bg-moon" />
				<span className="absolute top-[14px] left-[30px] size-6 rounded-full bg-moon-800/60" />
				<span className="absolute top-0 right-0 size-7 rounded-full bg-[#c7b3f7] dark:bg-paper-100" />
			</span>
			<span className={cn(heading, wordmark, 'text-display-1')}>MOON</span>
		</div>
	);
}

export function ProtoLogo() {
	return (
		<div className="flex items-center gap-7">
			<span className="relative size-[72px]">
				<span className="absolute bottom-0 left-0 size-[66px] rounded-full bg-proto" />
				<span className="absolute top-[22px] left-[24px] h-8 w-3 rotate-[30deg] rounded-full bg-proto-800/70" />
				<Sparkle className="absolute -top-1 -right-1 size-8 fill-proto-300 text-proto-300 dark:fill-paper-100 dark:text-paper-100" />
			</span>
			<span className={cn(heading, wordmark, 'text-display-1')}>PROTO</span>
		</div>
	);
}
