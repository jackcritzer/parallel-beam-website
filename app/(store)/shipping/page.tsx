// app/(store)/shipping/page.tsx
import type { Metadata } from "next";
import { basicMetadata } from "@/app/lib/seo";
import Container from "@/app/components/ui/Container";
import Link from "next/link";

export const metadata: Metadata = basicMetadata(
    "Shipping",
    "Shipping information for Parallel Beam orders."
);

function Card({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
            <h2 className="text-lg font-semibold text-black">{title}</h2>
            <div className="mt-2 text-black/70 leading-relaxed">{children}</div>
        </section>
    );
}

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
                            Shipping rates are calculated at checkout based on package weight, dimensions, and destination. We ship using
                            common carriers such as USPS and UPS.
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
                            International shipping may be enabled for select items. If available, it will show at checkout. Import duties
                            and taxes, if any, are the buyer’s responsibility.
                        </p>
                    </Card>
                </div>
            </div>
        </Container>
    );
}