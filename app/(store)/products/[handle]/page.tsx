// app/(store)/products/[handle]/page.tsx
import { shopifyFetch } from "@/app/lib/shopify/client";
import { PRODUCT_BY_HANDLE } from "@/app/lib/shopify/queries";
import AddToCart from "./ui/AddToCart";
import Container from "@/app/components/ui/Container";
import ProductImageCarousel from "@/app/components/store/ProductImageCarousel";
import { formatMoney } from "@/app/lib/utils/money";
import Link from "next/link";

type ProductQuery = {
    product: null | {
        title: string;
        description: string;
        images: { nodes: Array<{ url: string; altText: string | null }> };
        variants: {
            nodes: Array<{
                id: string;
                title: string;
                availableForSale: boolean;
                price: { amount: string; currencyCode: string };
            }>;
        };
    };
};

export default async function ProductPage(props: { params: Promise<{ handle: string }> }) {
    const { handle } = await props.params;

    const data = await shopifyFetch<ProductQuery>({
        query: PRODUCT_BY_HANDLE,
        variables: { handle },
        cache: "no-store",
    });

    if (!data.product) {
        return <div className="p-6">Product not found.</div>;
    }

    const product = data.product;
    const firstVariant = product.variants.nodes[0];
    const images = product.images.nodes;

    return (
        <Container>
            {/* Top: Gallery + Purchase */}
            <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
                <div>
                    <ProductImageCarousel images={images} productTitle={product.title} />
                </div>

                {/* Purchase column */}
                <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)]">
                    <div className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
                        <h1 className="text-3xl font-semibold text-black">{product.title}</h1>

                        <div className="mt-3 text-lg font-medium text-black">
                            {formatMoney(firstVariant.price.amount, firstVariant.price.currencyCode)}
                        </div>

                        <div className="mt-3 text-black/70 leading-relaxed">
                            {product.description}
                        </div>

                        <div className="mt-6">
                            <AddToCart
                                variants={product.variants.nodes.map((v) => ({
                                    id: v.id,
                                    title: v.title,
                                    availableForSale: v.availableForSale,
                                }))}
                            />
                        </div>

                        {/* Small trust + utility row */}
                        <div className="mt-6 grid gap-2 text-sm text-black/60">
                            <div>• Designed for real shop use</div>
                            <div>• Clear lead time and support</div>
                            <div>
                                • Questions?{" "}
                                <Link href="/#contact-section" className="text-black underline underline-offset-4">
                                    Contact us
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom: Minimal hardware sections */}
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
                <section className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-[0_10px_25px_rgba(0,0,0,0.06)] lg:col-span-2">
                    <h2 className="text-lg font-semibold text-black">Overview</h2>
                    <p className="mt-3 text-black/70 leading-relaxed">
                        Add a short, practical description here that explains what this does in a CNC workflow,
                        why it’s useful, and who it’s for. Keep it concrete and shop-focused.
                    </p>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-black/10 bg-black/5 p-4">
                            <div className="text-sm font-medium text-black">Compatibility</div>
                            <ul className="mt-2 space-y-1 text-sm text-black/70">
                                <li>• Router/table size: ___</li>
                                <li>• Material: MDF / phenolic / aluminum (___)</li>
                                <li>• Vacuum source: shop vac / pump (___)</li>
                            </ul>
                        </div>

                        <div className="rounded-2xl border border-black/10 bg-black/5 p-4">
                            <div className="text-sm font-medium text-black">What’s included</div>
                            <ul className="mt-2 space-y-1 text-sm text-black/70">
                                <li>• Vacuum plate</li>
                                <li>• Gasket material</li>
                                <li>• Hardware + fittings</li>
                            </ul>
                        </div>
                    </div>
                </section>

                <aside className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-[0_10px_25px_rgba(0,0,0,0.06)]">
                    <h2 className="text-lg font-semibold text-black">Lead time & shipping</h2>
                    <ul className="mt-3 space-y-2 text-sm text-black/70">
                        <li>• Lead time: ___ business days</li>
                        <li>• Ships from: Chicago, IL (edit if needed)</li>
                        <li>• Returns: see policy</li>
                    </ul>

                    <div className="mt-6 rounded-2xl border border-black/10 bg-black/5 p-4">
                        <div className="text-sm font-medium text-black">Need a custom version?</div>
                        <p className="mt-2 text-sm text-black/70">
                            If you need a different size, pattern, or mounting scheme, we can quote a custom build.
                        </p>
                        <Link
                            href="/#contact-section"
                            className="mt-3 inline-flex text-sm text-black underline underline-offset-4"
                        >
                            Request a quote →
                        </Link>
                    </div>
                </aside>
            </div>
        </Container>
    );
}