// app/(store)/products/[handle]/page.tsx
import { shopifyFetch } from "@/lib/shopify/client";
import { PRODUCT_BY_HANDLE } from "@/lib/shopify/queries";
import Container from "@/app/components/ui/Container";
import ProductMediaCarousel from "@/app/components/store/ProductMediaCarousel";
import { formatMoney } from "@/lib/utils/money";
import { normalizePdpSections } from "@/lib/shopify/pdp";
import { ProductSections } from "@/app/components/store/product/ProductSections";
import PurchasePanel from "./ui/PurchasePanel";
import StickyBuyBar from "@/app/components/store/StickyBuyBar";
import type {
    ShopifyImage,
    ShopifyProductVariant,
    ShopifyMetafieldWithReferences,
    ShopifyMetafieldValue
} from "@/lib/shopify/types";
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
        displayName: ShopifyMetafieldValue;
        displaySubtitle: ShopifyMetafieldValue;
        description: string;
        images: { nodes: ShopifyImage[] };
        options: Array<{ name: string; values: string[] }>;
        variants: { nodes: ShopifyProductVariant[] };
        pdpSections: ShopifyMetafieldWithReferences;
        shortDescription: ShopifyMetafieldValue;
        leadTime: ShopifyMetafieldValue;
        shippingSummary: ShopifyMetafieldValue;
        quickCompatibility: ShopifyMetafieldValue;
        supportNote: ShopifyMetafieldValue;
        compatibility: ShopifyMetafieldValue;
        madeToOrder: ShopifyMetafieldValue;
        includes: ShopifyMetafieldValue;
        returnWindow: ShopifyMetafieldValue;
        seo: null | {
            title: string | null;
            description: string | null;
        }
        userManual: null | {
            reference: null | {
                __typename: string;
                url?: string;
                alt?: string | null;
                mimeType?: string | null;
            };
        };
    };
};

export default async function ProductPage(props: { params: Promise<{ handle: string }> }) {
    const { handle } = await props.params;

    const data = await getProduct(handle);

    if (!data.product) {
        return <div className="p-6">Product not found.</div>;
    }

    const product = data.product;

    const displayName = product.displayName?.value?.trim() || product.title;
    const displaySubtitle = product.displaySubtitle?.value?.trim() || null;

    const images = product.images.nodes;

    const userManual =
        product.userManual?.reference?.__typename === "GenericFile"
            ? product.userManual.reference
            : null;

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

    const directAdd = !hasMeaningfulOptions;

    return (
        <>
            <Container>
                {/* Mobile: Title only above images */}
                <div className="lg:hidden mb-4 w-full px-2 pt-1">
                    <h1 className="text-[2rem] font-semibold tracking-tight text-black">
                        {displayName}
                    </h1>

                    {displaySubtitle ? (
                        <div className="mt-1 text-sm font-medium 0">
                            {displaySubtitle}
                        </div>
                    ) : null}

                    {product.shortDescription?.value ? (
                        <div className="mt-3 max-w-[34ch] text-sm leading-normal text-black/70">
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
                            <div className="mb-4 flex items-baseline gap-1.5">
                                <span className="text-[2.25rem] font-semibold tracking-tight text-black">
                                    {priceText}
                                </span>
                            </div>
                            <PurchasePanel
                                madeToOrder={product.madeToOrder?.value === "true"}
                                leadTime={product.leadTime?.value ?? null}
                                options={product.options}
                                variants={product.variants.nodes}
                                includes={product.includes}
                                returnWindow={product.returnWindow}
                                quickCompatibility={product.quickCompatibility}
                            />
                            <div className="mt-4 mb-4 grid gap-1 border-t border-black/10 pt-3 pl-2 text-xs text-black/50">
                                {product.shippingSummary?.value ? <div>✓ {product.shippingSummary.value}</div> : null}
                                {product.leadTime?.value ? <div>✓ {product.leadTime.value}</div> : null}
                                {product.returnWindow?.value ? <div>✓ {product.returnWindow.value}</div> : null}
                            </div>

                            {product.includes?.value ? (
                                <div className="mt-4 rounded-xl border border-black/10 bg-black/[0.02] px-3 py-2.5">
                                    <div className="text-[11px] font-medium uppercase tracking-wide text-black/45">
                                        In the box
                                    </div>
                                    <div className="mt-1 text-xs leading-5 text-black/60">
                                        {product.includes.value}
                                    </div>
                                </div>
                            ) : null}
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
                            <h1 className="text-3xl font-semibold tracking-tight text-black">
                                {displayName}
                            </h1>

                            {displaySubtitle ? (
                                <div className="mt-1 text-xs font-semibold tracking-wide uppercase text-black/40">
                                    {displaySubtitle}
                                </div>
                            ) : null}

                            {product.shortDescription?.value ? (
                                <div className="mt-3 max-w-[36ch] text-[0.95rem] leading-6 text-black/70">
                                    {product.shortDescription.value}
                                </div>
                            ) : null}

                            <div className="mt-5 flex items-baseline gap-1.5">
                                <span className="text-[2.2rem] font-semibold tracking-tight text-black">
                                    {priceText}
                                </span>
                            </div>

                            <div className="mt-5">
                                <PurchasePanel
                                    madeToOrder={product.madeToOrder?.value === "true"}
                                    leadTime={product.leadTime?.value ?? null}
                                    options={product.options}
                                    variants={product.variants.nodes}
                                    includes={product.includes}
                                    returnWindow={product.returnWindow}
                                    quickCompatibility={product.quickCompatibility}
                                />
                            </div>

                            <div className="mt-4 grid gap-1 border-t border-black/10 pt-3 pl-2 text-xs text-black/50">
                                {product.quickCompatibility?.value ? <div className="mt-3 text-xs text-black/45">✓ {product.quickCompatibility.value}</div> : null}
                                {product.shippingSummary?.value ? <div>✓ {product.shippingSummary.value}</div> : null}
                                {product.leadTime?.value ? <div>✓ {product.leadTime.value}</div> : null}
                                {product.returnWindow?.value ? <div>✓ {product.returnWindow.value}</div> : null}


                            </div>

                            {product.includes?.value ? (
                                <div className="mt-4 rounded-xl border border-black/10 bg-black/[0.02] px-3 py-2.5">
                                    <div className="text-[11px] font-medium uppercase tracking-wide text-black/45">
                                        In the box
                                    </div>
                                    <div className="mt-1 text-xs leading-5 text-black/60">
                                        {product.includes.value}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
                <ProductSections sections={sections} userManualUrl={userManual?.url ?? null} />
            </Container>

            <StickyBuyBar priceText={priceText} ctaLabel={ctaLabel} directAdd={directAdd} />
        </>

    );
}