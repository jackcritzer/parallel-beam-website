import Link from "next/link";
import Image from "next/image";
import { shopifyFetch } from "@/lib/shopify/client";
import { PRODUCT_FEATURED_BY_HANDLE, PRODUCTS_LIST } from "@/lib/shopify/queries";
import { formatMoney } from "@/lib/utils/money";
import { ShopifyProductCard } from "@/lib/shopify/types";
import Container from "@/app/components/ui/Container";
import type { Metadata } from "next";
import { basicMetadata } from "@/lib/seo";

export const metadata: Metadata = basicMetadata(
    "Shop",
    "CNC fixtures, engineered tools, and precision-crafted shop projects."
);

type ProductsListResp = {
    products: {
        nodes: Array<ShopifyProductCard>;
    };
};

type FeaturedProductResp = {
    product: null | ShopifyProductCard;
};

export default async function ShopPage() {
    const featuredHandle = process.env.FEATURED_PRODUCT_URL;

    const [featuredRes, listRes] = await Promise.all([
        shopifyFetch<FeaturedProductResp>({
            query: PRODUCT_FEATURED_BY_HANDLE,
            variables: { handle: featuredHandle },
            cache: "no-store",
        }),
        shopifyFetch<ProductsListResp>({
            query: PRODUCTS_LIST,
            variables: { first: 24 },
            cache: "no-store",
        }),
    ]);

    const featured = featuredRes.product;
    const productsAll = listRes.products.nodes;
    const products = productsAll.filter((p) => p.handle !== featuredHandle);

    const featuredCopy =
        featured?.shortDescription?.value ||
        featured?.cardSubtitle?.value ||
        featured?.description ||
        "";

    return (
        <Container>
            <div className="flex w-full gap-4">
                <div className="px-2 py-2">
                    <h1 className="text-3xl font-semibold text-black">Shop</h1>
                    <p className="mt-2 text-black/70">CNC fixtures, engineered tools, and precision-crafted shop projects.</p>
                </div>
            </div>

            {/* Featured */}
            {featured ? (
                <div className="mt-4 lg:mt-8 rounded-3xl border border-black/10 bg-white/80 p-5 shadow-[0_20px_40px_rgba(0,0,0,0.08)] sm:p-8">
                    <div className="text-[11px] font-medium tracking-wider text-black/40">Featured Product</div>
                    <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
                        <div>
                            <h2 className="mt-2 text-3xl font-semibold text-black">{featured.title}</h2>

                            {featuredCopy ? (
                                <p className="mt-3 text-black/70 leading-relaxed whitespace-pre-line">
                                    {featuredCopy}
                                </p>
                            ) : null}

                            <div className="mt-4 text-black flex justify-between">
                                <span className="text-lg font-medium">
                                    {formatMoney(
                                        featured.priceRange.minVariantPrice.amount,
                                        featured.priceRange.minVariantPrice.currencyCode
                                    )}
                                </span>
                                <Link
                                    href={`/products/${featured.handle}`}
                                    className="rounded-full border border-black/10 bg-black/5 px-5 py-2 text-sm text-black hover:bg-black/10"
                                >
                                    View details
                                </Link>
                            </div>
                        </div>

                        <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-black/5">
                            <div className="relative aspect-[4/3] w-full">
                                {featured.featuredImage?.url ? (
                                    <Image
                                        src={featured.featuredImage.url}
                                        alt={featured.featuredImage.altText ?? featured.title}
                                        fill
                                        className="object-cover group-hover:scale-[1.02] transition"
                                        sizes="(max-width: 1024px) 100vw, 560px"
                                        priority
                                    />
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}

            <h2 className="mt-10 lg:mt-12 text-sm font-semibold tracking-tight text-black/70 w-full pl-2">
                All Products
            </h2>

            {/* Grid */}
            <div className="mt-4 lg:mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => {
                    const price = p.priceRange.minVariantPrice;
                    const subtitle = p.cardSubtitle?.value || p.shortDescription?.value || "";

                    const madeToOrder = p.madeToOrder?.value === "true";
                    const v0 = p.variants?.nodes?.[0];
                    const qa = v0?.quantityAvailable;

                    const isSoldOut =
                        !madeToOrder && (v0?.availableForSale === false || (typeof qa === "number" && qa <= 0));

                    const badgeText = madeToOrder
                        ? "Made to order"
                        : isSoldOut
                            ? "Sold out"
                            : typeof qa === "number"
                                ? `${qa} in stock`
                                : null;

                    return (
                        <Link
                            key={p.id}
                            href={`/products/${p.handle}`}
                            className="group rounded-2xl border border-black/10 bg-white/70 p-4 hover:bg-white/90 transition shadow-[0_10px_25px_rgba(0,0,0,0.06)]"
                        >
                            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-black/10 bg-black/5">
                                {/* {badgeText ? (
                                    <div className="absolute right-3 top-3 z-10 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-xs font-medium text-black/70 backdrop-blur">
                                        {badgeText}
                                    </div>
                                ) : null} */}

                                {p.featuredImage?.url ? (
                                    <Image
                                        src={p.featuredImage.url}
                                        alt={p.featuredImage.altText ?? p.title}
                                        fill
                                        className={`object-cover group-hover:scale-[1.02] transition ${isSoldOut ? ' opacity-70' : ''}`}
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                    />
                                ) : null}
                            </div>

                            <div className="flex flex-col">
                                <div className="mt-3">
                                    <h3 className="text-sm font-semibold text-black">{p.title}</h3>

                                    {subtitle ? (
                                        <p className="mt-1 text-sm text-black/60 line-clamp-2">
                                            {subtitle}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="mt-auto pt-3 flex justify-between">
                                    <p className="text-sm font-medium text-black">
                                        {formatMoney(price.amount, price.currencyCode)}
                                    </p>

                                    <span className="shrink-0 rounded-full border border-black/10 bg-black/5 px-3 py-1 text-sm text-black/80 group-hover:text-black">
                                        View details
                                    </span>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </Container>
    );
}
