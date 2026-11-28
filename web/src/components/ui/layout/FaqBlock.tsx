import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';

export interface FaqBlockProps {
	questions: {
		question: string;
		answer: React.ReactNode;
	}[];
}

export function FaqBlock({ questions }: FaqBlockProps) {
	return (
		<section className="px-6 pt-[60px] pb-16 md:px-12">
			<Heading level={2}>Questions</Heading>

			<div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-2">
				{questions.map((item) => (
					<div key={item.question}>
						<Heading level={3} size="card">
							{item.question}
						</Heading>
						<Text className="mt-3" tone="muted">
							{item.answer}
						</Text>
					</div>
				))}
			</div>
		</section>
	);
}
