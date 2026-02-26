// app/page.tsx
import Link from "next/link";
import Image from "next/image";
import { shopifyFetch } from "@/app/lib/shopify/client";
import { PRODUCT_FEATURED_BY_HANDLE } from "@/app/lib/shopify/queries";
import { formatMoney } from "@/app/lib/utils/money";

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
	const handle = "vacuum-pressure-foot";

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
		<div className="space-y-14">
			{/* HERO */}
			<section className="grid gap-8 lg:grid-cols-2 lg:items-center">
				<div>
					<h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-black">
						Precision tools and small-batch shop projects.
					</h1>

					<p className="mt-4 text-lg text-black/70 leading-relaxed">
						Parallel Beam designs and builds CNC fixtures, engineered tools, and precision-crafted shop items.
						Built for real use. Clear lead times. Direct support.
					</p>

					<div className="mt-6 flex flex-wrap gap-3">
						<Link
							href="/shop"
							className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black px-5 py-2 text-sm font-medium text-white hover:bg-black/90"
						>
							Shop products
						</Link>

						<Link
							href="/support"
							className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-black/5"
						>
							Support
						</Link>
					</div>

					<div className="mt-6 grid gap-2 text-sm text-black/60">
						<div>• Designed for shop workflow</div>
						<div>• Made-to-order options</div>
						<div>• Small-run projects when we have capacity</div>
					</div>
				</div>

				{/* HERO VISUAL */}
				<div className="rounded-3xl border border-black/10 bg-white/70 p-4 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
					<div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/10 bg-white">
						<Image
							src="/images/herosection/hero1.jpg"
							alt="Parallel Beam shop work"
							width={1600}
							height={1000}
							className="h-full w-full object-cover"
							priority
						/>
					</div>
					<div className="mt-3 text-sm text-black/60">
						CNC fixtures, workholding, and engineered shop tools built in-house.
					</div>
				</div>
			</section>

			{/* HOW IT WORKS (tight + technical) */}
			<section className="rounded-3xl border border-black/10 bg-white/70 p-6">
				<div className="grid gap-3 sm:grid-cols-3 text-sm text-black/70">
					<div className="rounded-2xl border border-black/10 bg-white/60 p-4">
						<div className="text-xs font-semibold tracking-wider text-black/50">01</div>
						<div className="mt-1 font-medium text-black">Order</div>
						<div className="mt-1">Lead time is shown on the product page.</div>
					</div>
					<div className="rounded-2xl border border-black/10 bg-white/60 p-4">
						<div className="text-xs font-semibold tracking-wider text-black/50">02</div>
						<div className="mt-1 font-medium text-black">Build &amp; verify</div>
						<div className="mt-1">Small-batch production with practical QC.</div>
					</div>
					<div className="rounded-2xl border border-black/10 bg-white/60 p-4">
						<div className="text-xs font-semibold tracking-wider text-black/50">03</div>
						<div className="mt-1 font-medium text-black">Ship</div>
						<div className="mt-1">Tracking provided at fulfillment.</div>
					</div>
				</div>
			</section>

			{/* FEATURED PRODUCT */}
			<section className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
				<div className="flex items-center justify-between gap-4">
					<div>
						<div className="text-xs font-semibold tracking-wider text-black/50">FEATURED</div>
						<h2 className="mt-2 text-2xl font-semibold text-black">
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

				<div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-center">
					{/* Copy */}
					<div>
						{price ? (
							<div className="text-lg font-medium text-black">
								{formatMoney(price.amount, price.currencyCode)}
								<span className="ml-2 text-sm text-black/50">starting</span>
							</div>
						) : null}

						{featuredCopy ? (
							<p className="mt-3 text-black/70 leading-relaxed whitespace-pre-line">
								{featuredCopy}
							</p>
						) : null}

						<div className="mt-5 grid gap-2 text-sm text-black/60">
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
					<div className="rounded-2xl border border-black/10 bg-white p-3">
						<div className="aspect-square overflow-hidden rounded-xl bg-white">
							{img?.url ? (
								<Image
									src={img.url}
									alt={img.altText ?? product?.title ?? "Featured product"}
									width={900}
									height={900}
									className="h-full w-full object-cover"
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
			<section>
				<h2 className="text-xl font-semibold text-black">What we make</h2>
				<p className="mt-2 text-black/70">A mix of serious shop tools and small-run precision projects.</p>

				<div className="mt-6 grid gap-4 md:grid-cols-3">
					{[
						{ title: "CNC Fixtures", desc: "Workholding and fixtures designed for repeatability." },
						{ title: "Engineered Tools", desc: "Shop tools built for speed, accuracy, and consistency." },
						{ title: "Small-Run Projects", desc: "Precision-crafted items when we have capacity." },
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
					<div>• Clear lead time on made-to-order products</div>
					<div>• Practical documentation and setup guidance</div>
					<div>• Compatibility questions answered before purchase</div>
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