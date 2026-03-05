// app/(store)/shipping/page.tsx
import type { Metadata } from "next";
import { basicMetadata } from "@/lib/seo";
import Container from "@/app/components/ui/Container";
import Link from "next/link";
import Card from "@/app/components/ui/Card";

export const metadata: Metadata = basicMetadata(
    "Shipping",
    "Shipping information for Parallel Beam orders."
);

export default function ShippingPage() {
    return (
        <Container>
            <div className="max-w-3xl">
                <h1 className="text-3xl font-semibold text-black">Shipping</h1>

                <div className="mt-6 space-y-6">
                    <Card title="Processing time">
                        <p>
                            In-stock orders typically ship within 1–2 business days. If an item has a longer lead time, it will be shown on
                            the product page.
                        </p>
                    </Card>

                    <Card title="Rates and carriers">
                        <p>
                            Shipping costs are shown at checkout.
                        </p>
                    </Card>

                    <Card title="Tracking">
                        <p>Tracking is provided once your order ships.</p>
                    </Card>

                    <Card title="Problems in transit">
                        <p>
                            If your package arrives damaged, contact us within 5 days and include photos of the box and the product.{" "}
                            <Link href="/contact" className="text-black underline underline-offset-4">
                                Contact us
                            </Link>
                            .
                        </p>
                    </Card>

                    <Card title="International">
                        <p>
                            We currently ship within the United States only. International shipping may be added in the future.
                        </p>
                    </Card>
                </div>
            </div>
        </Container>
    );
}