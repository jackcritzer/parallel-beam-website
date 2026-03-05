// app/(store)/products/[handle]/page.tsx
import { shopifyFetch } from "@/lib/shopify/client";
import { PRODUCT_BY_HANDLE, DEBUG_QUERY } from "@/lib/shopify/queries";
import AddToCart from "./ui/AddToCart";
import Container from "@/app/components/ui/Container";
import ProductMediaCarousel from "@/app/components/store/ProductMediaCarousel";
import { formatMoney } from "@/lib/utils/money";
import { normalizePdpSections } from "@/lib/shopify/pdp";
import { ProductSections } from "@/app/components/store/product/ProductSections";
import PurchaseBox from "./ui/PurchaseBox";
import PurchasePanel from "./ui/PurchasePanel";
import StickyBuyBar from "@/app/components/store/StickyBuyBar";
import type {
    ShopifyImage,
    ShopifyProductVariant,
    ShopifyMetafieldWithReferences,
    ShopifyMetafieldValue
} from "@/lib/shopify/types";

import Link from "next/link";

import type { Metadata } from "next";
import { title as titleWithSite } from "@/lib/seo";

async function getProduct(handle: string) {
    return shopifyFetch<ProductQuery>({
        query: PRODUCT_BY_HANDLE,
        variables: { handle },
        cache: "no-store",
    });
}

export async function generateMetadata(
    props: { params: Promise<{ handle: string }> }
) {
    const { handle } = await props.params;
    const data = await getProduct(handle);
    return {
        title: titleWithSite(data.product?.title ?? "Product"),
        description:
            data.product?.seo?.description ??
            data.product?.shortDescription?.value ??
            "Shop premium CNC router accessories from Parallel Beam.",
    };
}

export type ProductQuery = {
    product: null | {
        title: string;
        description: string;
        images: { nodes: ShopifyImage[] };
        options: Array<{ name: string; values: string[] }>;
        variants: { nodes: ShopifyProductVariant[] };
        pdpSections: ShopifyMetafieldWithReferences;
        shortDescription: ShopifyMetafieldValue;
        leadTime: ShopifyMetafieldValue;
        shippingSummary: ShopifyMetafieldValue;
        supportNote: ShopifyMetafieldValue;
        compatibility: ShopifyMetafieldValue;
        madeToOrder: ShopifyMetafieldValue;
        includes: ShopifyMetafieldValue;
        returnWindow: ShopifyMetafieldValue;
        seo: null | {
            title: string | null;
            description: string | null;
        }
    };
};

export default async function ProductPage(props: { params: Promise<{ handle: string }> }) {
    const { handle } = await props.params;

    const data = await getProduct(handle);

    if (!data.product) {
        return <div className="p-6">Product not found.</div>;
    }

    const product = data.product;
    const images = product.images.nodes;

    // after fetching product
    const sections = normalizePdpSections(product.pdpSections?.references?.nodes);
    const compatibilityChips: string[] = product.compatibility?.value ? JSON.parse(product.compatibility.value) : [];

    const meaningfulOptions = (product.options ?? []).filter((o) => {
        const n = (o.name ?? "").trim().toLowerCase();
        return n !== "title" && n !== "default title";
    });

    const hasMeaningfulOptions = meaningfulOptions.length > 0 && (meaningfulOptions[0]?.values?.length ?? 0) > 1;

    const firstVariant = product.variants.nodes[0] ?? null;
    const priceText = firstVariant
        ? formatMoney(firstVariant.price.amount, firstVariant.price.currencyCode)
        : "";

    const ctaLabel = hasMeaningfulOptions ? "Select options" : "Add to cart";

    return (
        <>
            <Container>
                {/* Mobile: Title only above images */}
                <div className="lg:hidden mb-4 w-full">
                    <h1 className="text-2xl font-semibold text-black">{product.title}</h1>
                    {product.shortDescription?.value ? (
                        <div className="mt-3 text-black/70 leading-snug max-w-[42ch] text-sm">
                            {product.shortDescription.value}
                        </div>
                    ) : null}
                </div>

                {/* Top: Gallery + Purchase */}
                <div className="grid gap-4 lg:gap-10 lg:grid-cols-2 lg:items-start w-full min-w-0">
                    <div className="order-2 lg:order-1 min-w-0 space-y-4 lg:space-y-6">
                        <div className="min-w-0 relative overflow-hidden">
                            <ProductMediaCarousel images={images} productTitle={product.title} />
                        </div>
                        {compatibilityChips.length > 0 &&
                            <div className="mt-4 hidden flex-wrap gap-2 lg:flex">
                                {compatibilityChips.slice(0, 6).map((item) => (
                                    <span
                                        key={item}
                                        className="inline-flex items-center rounded-full border border-black/5 bg-black/[0.03] px-2 py-1 text-xs text-black/70"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>

                        }

                        <div id="purchase" />

                        {/* Mobile: compact purchase block under images */}
                        <div className="mt-4 lg:hidden rounded-2xl border border-black/10 bg-white/70 p-4 shadow-[0_12px_24px_rgba(0,0,0,0.08)]">
                            <PurchasePanel
                                madeToOrder={product.madeToOrder?.value === "true"}
                                leadTime={product.leadTime?.value ?? null}
                                options={product.options}
                                variants={product.variants.nodes}
                                includes={product.includes}
                                returnWindow={product.returnWindow}
                            />
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 lg:hidden">
                            {compatibilityChips.length > 0 &&
                                <div className="mt-2 flex flex-wrap gap-2 lg:hidden">
                                    {compatibilityChips.slice(0, 4).map((item) => (
                                        <span
                                            key={item}
                                            className="inline-flex items-center rounded-full border border-black/5 bg-black/[0.03] px-2 py-0.5 text-[11px] text-black/70"
                                        >
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            }
                        </div>
                    </div>

                    {/* Purchase column (desktop only) */}
                    <div className="hidden lg:block order-1 lg:order-2">
                        <div className="rounded-3xl border border-black/10 bg-white/70 p-4 sm:p-6 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
                            <h1 className="text-2xl sm:text-3xl font-semibold text-black">{product.title}</h1>

                            {product.shortDescription?.value ? (
                                <div className="mt-3 text-black/70 leading-snug max-w-[42ch] text-sm">
                                    {product.shortDescription.value}
                                </div>
                            ) : null}

                            <div className="mt-6">
                                <PurchasePanel
                                    madeToOrder={product.madeToOrder?.value === "true"}
                                    leadTime={product.leadTime?.value ?? null}
                                    options={product.options}
                                    variants={product.variants.nodes}
                                    includes={product.includes}
                                    returnWindow={product.returnWindow}
                                />
                            </div>

                            <div className="mt-6 grid gap-1 text-xs text-black/50">
                                {product.shippingSummary?.value ? <div>• {product.shippingSummary.value}</div> : null}
                                {product.supportNote?.value ? <div>• {product.supportNote.value}</div> : null}

                                {/* <div>
                                    • Questions?{" "}
                                    <Link href="/contact" className="text-black underline underline-offset-4">
                                        Contact us
                                    </Link>
                                </div> */}
                            </div>
                        </div>
                    </div>
                </div>

                <ProductSections sections={sections} />
                {/* <StickyBuyBar /> */}
            </Container>
            <StickyBuyBar priceText={priceText} ctaLabel={ctaLabel} />
        </>

    );
}