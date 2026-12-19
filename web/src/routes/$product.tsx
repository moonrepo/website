import { createFileRoute, notFound } from '@tanstack/react-router';
import { isProduct } from '@/lib/products';

// Parent of all `/<product>/*` routes. Custom product pages, like
// `/moon/playground`, can be added to `$product`, as static routes take
// precedence over the splat in `$product/_docs`.
//
// Pages in `$product/_docs` that aren't found should target this route with
// `routeId`, as the not found page has its own header and footer, and would
// otherwise render within the docs layout.
export const Route = createFileRoute('/$product')({
	beforeLoad: ({ params }) => {
		if (!isProduct(params.product)) {
			throw notFound();
		}
	},
});
