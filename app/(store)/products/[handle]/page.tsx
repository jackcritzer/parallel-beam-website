// app/(store)/products/[handle]/page.tsx
import Image from "next/image";
import { shopifyFetch } from "@/app/lib/shopify/client";
import { PRODUCT_BY_HANDLE } from "@/app/lib/shopify/queries";
import AddToCart from "./ui/AddToCart";
import Container from "@/app/components/ui/Container";
import ProductImageCarousel from "@/app/components/store/ProductImageCarousel";

import { formatMoney } from "@/app/lib/utils/money";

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

export default async function ProductPage(
    props: { params: Promise<{ handle: string }> }
) {
    const { handle } = await props.params;

    const data = await shopifyFetch<ProductQuery>({
        query: PRODUCT_BY_HANDLE,
        variables: { handle },
        cache: "no-store",
    });

    if (!data.product) {
        return <div className="p-6">Product not found.</div>;
    }

    const firstVariant = data.product.variants.nodes[0];

    const images = data.product.images.nodes;

    return (
        <Container>
            <div className="flex flex-row gap-20">
                <div className="flex flex-1">
                    <ProductImageCarousel images={images} productTitle={data.product.title} />
                </div>
                <div className="flex-1">
                    <h1 className="text-3xl font-bold">{data.product.title}</h1>
                    <p className="mt-2 text-m opacity-80">{data.product.description}</p>

                    <div className="mt-6">
                        <div className="text-xl font-semibold">
                            {formatMoney(firstVariant.price.amount, firstVariant.price.currencyCode)} {firstVariant.price.currencyCode}
                        </div>

                        <AddToCart
                            variants={data.product.variants.nodes.map(v => ({
                                id: v.id,
                                title: v.title,
                                availableForSale: v.availableForSale,
                            }))}
                        />
                    </div>
                </div>

            </div>

        </Container>
    );
}
