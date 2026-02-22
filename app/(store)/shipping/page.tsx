import type { Metadata } from "next";
import { basicMetadata } from "@/app/lib/seo";
import Container from "@/app/components/ui/Container";

export const metadata: Metadata = basicMetadata(
    "Shipping",
    "Shipping timelines, tracking, and delivery details."
);

export default function ShippingPage() {
    return (
        <Container>
            <div className="max-w-3xl">
                <h1 className="text-3xl font-semibold text-black">Shipping</h1>

                <div className="mt-6 space-y-6 text-black/70 leading-relaxed">
                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Lead time</h2>
                        <p className="mt-2">
                            Lead time is listed on each product page. Made-to-order items ship after they’re built and QC’d.
                            In-stock items typically ship faster.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Carriers & tracking</h2>
                        <p className="mt-2">
                            We ship with common carriers (UPS/USPS/FedEx depending on size and destination).
                            You’ll receive a tracking link once your order ships.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Shipping cost</h2>
                        <p className="mt-2">
                            Shipping is calculated at checkout based on package size/weight and destination.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">International</h2>
                        <p className="mt-2">
                            If international shipping is available for an item, it will show at checkout.
                            Import duties/taxes (if any) are the buyer’s responsibility.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Problems in transit</h2>
                        <p className="mt-2">
                            If your package arrives damaged, please contact us within 48 hours and include photos of the box
                            and the product. We’ll make it right.
                        </p>
                    </section>
                </div>
            </div>
        </Container>
    );
}