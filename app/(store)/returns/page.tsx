import type { Metadata } from "next";
import { basicMetadata } from "@/app/lib/seo";
import Container from "@/app/components/ui/Container";

export const metadata: Metadata = basicMetadata(
    "Returns",
    "Return policy for Parallel Beam products."
);

export default function ReturnsPage() {
    return (
        <Container>
            <div className="max-w-3xl">
                <h1 className="text-3xl font-semibold text-black">Returns</h1>

                <div className="mt-6 space-y-6 text-black/70 leading-relaxed">
                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">General policy</h2>
                        <p className="mt-2">
                            We want you to be confident before you buy. If you’re unsure about fit or compatibility, contact us first.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Eligible returns</h2>
                        <p className="mt-2">
                            In-stock items may be eligible for return within 14 days of delivery if unused and in original condition.
                            Return shipping is the buyer’s responsibility unless the item arrived damaged or incorrect.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Non-returnable</h2>
                        <p className="mt-2">
                            Made-to-order products are generally not returnable unless there’s a defect or we shipped the wrong item.
                            (We build these specifically for your order.)
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Damaged / defective</h2>
                        <p className="mt-2">
                            If something arrives damaged or defective, contact us within 48 hours with photos.
                            We’ll troubleshoot and, if needed, repair/replace/refund.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">How to start a return</h2>
                        <p className="mt-2">
                            Email us with your order number and a short description. If applicable, include photos.
                            We’ll reply with next steps.
                        </p>
                    </section>
                </div>
            </div>
        </Container>
    );
}