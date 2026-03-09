// app/page.tsx
import Link from "next/link";
import Image from "next/image";
import { shopifyFetch } from "@/lib/shopify/client";
import { PRODUCT_FEATURED_BY_HANDLE } from "@/lib/shopify/queries";
import { formatMoney } from "@/lib/utils/money";

type FeaturedProductQuery = {
	product: null | {
		title: string;
		handle: string;
		description: string;
		featuredImage: { url: string; altText: string | null } | null;
		priceRange: {
			minVariantPrice: { amount: string; currencyCode: string };
		};
		cardSubtitle: null | { value: string | null };
		shortDescription: null | { value: string | null };
		leadTime: null | { value: string | null };
		shippingSummary: null | { value: string | null };
		supportNote: null | { value: string | null };
	};
};

export default async function HomePage() {
	const handle = process.env.FEATURED_PRODUCT_URL;

	const data = await shopifyFetch<FeaturedProductQuery>({
		query: PRODUCT_FEATURED_BY_HANDLE,
		variables: { handle },
		cache: "no-store",
	});

	const product = data.product;
	const img = product?.featuredImage ?? null;
	const price = product?.priceRange?.minVariantPrice ?? null;

	const featuredCopy =
		product?.shortDescription?.value ||
		product?.cardSubtitle?.value ||
		product?.description ||
		"";

	return (
		<div className="space-y-8 lg:space-y-8 px-3 py-4 lg:p-0">
			{/* HERO */}
			<section className="grid gap-6 lg:gap-8 lg:grid-cols-2 lg:items-center lg:p-4">
				<div className="px-3 py-2">
					<h1 className="text-3xl lg:text-4xl sm:text-5xl font-semibold tracking-tight text-black">
						Tools and shop projects built for real CNC workflows.
					</h1>

					<p className="mt-6 text-m lg:text-m text-black/70 leading-normal lg:leading-normal max-w-[60-ch]">
						Parallel Beam designs CNC fixtures, engineered tools, and small-run shop projects — prototyped and built in our shop.
					</p>

					<div className="mt-6 flex flex-wrap gap-3">
						<Link
							href="/shop"
							className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black px-5 py-2 text-sm font-medium text-white hover:bg-black/90"
						>
							Shop products
						</Link>
					</div>

					<div className="mt-4 grid gap-1 text-sm text-black/60">
						<div>• Designed and built in-house </div>
						<div>• Tools for real CNC workflows </div>
						<div>• Small-run experimental projects</div>
					</div>
				</div>

				{/* HERO VISUAL */}
				<div className="rounded-3xl border border-black/10 bg-white/70 p-4 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
					<div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/10 bg-white">
						<Image
							src="/images/hero/hero.jpg"
							alt="Parallel Beam shop work"
							width={1600}
							height={1000}
							className="h-full w-full object-cover"
							priority
						/>
					</div>
					{/* <div className="mt-3 text-sm text-black/60">
						CNC fixtures, workholding, and engineered shop tools built in-house.
					</div> */}
				</div>
			</section>

			{/* FEATURED PRODUCT */}
			<section className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.08)] lg:!mt-12">
				<div className="flex items-center justify-between gap-4">
					<div>
						<div className="text-[11px] font-medium tracking-wider text-black/40">Featured Product</div>
						<h2 className="mt-2 text-2xl font-semibold text-black max-w-[30ch]">
							{product?.title ?? "Featured Product"}
						</h2>
					</div>

					<Link
						href={product ? `/products/${product.handle}` : "/shop"}
						className="hidden sm:inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-black/5 whitespace-nowrap"
					>
						View details
					</Link>
				</div>

				<div className="mt-2 grid gap-8 lg:grid-cols-2 lg:items-center">
					{/* Copy */}
					<div>
						{featuredCopy ? (
							<p className="text-black/70 leading-relaxed whitespace-pre-line">
								{featuredCopy}
							</p>
						) : null}

						{price ? (
							<div className="text-lg font-medium text-black mt-4">
								<span className="mr-1 text-sm text-black/50">Starting at </span>
								{formatMoney(price.amount, price.currencyCode)}
							</div>
						) : null}

						<div className="mt-5 grid gap-1 text-sm text-black/60">
							{product?.leadTime?.value ? <div>• {product.leadTime.value}</div> : <div>• Lead time shown on product page</div>}
							{product?.shippingSummary?.value ? <div>• {product.shippingSummary.value}</div> : <div>• Shipping calculated at checkout</div>}
							{product?.supportNote?.value ? <div>• {product.supportNote.value}</div> : <div>• Direct support for compatibility questions</div>}
						</div>

						<div className="mt-6 flex gap-3">
							<Link
								href={product ? `/products/${product.handle}` : "/shop"}
								className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black px-5 py-2 text-sm font-medium text-white hover:bg-black/90"
							>
								View product
							</Link>
							<Link
								href="/shop"
								className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-black/5"
							>
								Browse all
							</Link>
						</div>
					</div>

					{/* Image */}
					<div className="rounded-2xl border border-black/10 bg-white p-4">
						<div className="overflow-hidden rounded-lg bg-white">
							{img?.url ? (
								<Image
									src={img.url}
									alt={img.altText ?? product?.title ?? "Featured product"}
									width={600}
									height={600}
									className="object-cover"
								/>
							) : (
								<div className="h-full w-full" />
							)}
						</div>
					</div>
				</div>

				<div className="mt-4 sm:hidden">
					<Link
						href={product ? `/products/${product.handle}` : "/shop"}
						className="inline-flex w-full items-center justify-center rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-black/5"
					>
						View details
					</Link>
				</div>
			</section>

			{/* WHAT WE MAKE */}
			<section className="px-0 lg:px-6 pb-4 lg:pb-6 pt-2 lg:pt-4">
				<div className="px-3">
					<h2 className="text-xl font-semibold text-black">What we make</h2>
					<p className="mt-2 text-black/70">
						Tools, fixtures, and small-run shop projects.
					</p>
				</div>
				<div className="mt-6 grid gap-4 md:grid-cols-3">
					{[
						{ title: "CNC Fixtures", desc: "Workholding and fixtures designed for repeatable setups." },
						{ title: "Engineered Tools", desc: "Tools designed to solve real shop workflow problems." },
						{ title: "Small-Run Projects", desc: "Experimental designs, puzzles, and small-batch shop projects." },
					].map((card) => (
						<div
							key={card.title}
							className="rounded-2xl border border-black/10 bg-white/70 p-5 shadow-[0_12px_30px_rgba(0,0,0,0.06)]"
						>
							<div className="text-base font-semibold text-black">{card.title}</div>
							<div className="mt-2 text-sm text-black/70">{card.desc}</div>
							<Link
								href="/shop"
								className="mt-4 inline-flex text-sm font-medium text-black underline underline-offset-4"
							>
								Browse →
							</Link>
						</div>
					))}
				</div>
			</section>

			{/* SUPPORT / TRUST */}
			<section className="rounded-3xl border border-black/10 bg-white/70 p-6">
				<h2 className="text-xl font-semibold text-black">Built in-house. Supported in-house.</h2>
				<div className="mt-3 grid gap-2 text-sm text-black/70">
					<div>• Clear lead times on made-to-order tools</div>
					<div>• Practical setup guides and documentation</div>
					<div>• Compatibility help before purchase</div>
				</div>

				<div className="mt-6 flex flex-wrap gap-3">
					<Link
						href="/support"
						className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-black/5"
					>
						Support
					</Link>
					<Link
						href="/shop"
						className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black px-5 py-2 text-sm font-medium text-white hover:bg-black/90"
					>
						Shop
					</Link>
				</div>
			</section>
		</div>
	);
}