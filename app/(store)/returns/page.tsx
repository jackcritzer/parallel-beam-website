// app/(store)/returns/page.tsx
import type { Metadata } from "next";
import { basicMetadata } from "@/lib/seo";
import Container from "@/app/components/ui/Container";
import Link from "next/link";
import Card from "@/app/components/ui/Card";

export const metadata: Metadata = basicMetadata(
    "Returns",
    "Return policy for Parallel Beam products."
);

export default function ReturnsPage() {
    return (
        <Container>
            <div className="max-w-3xl">
                <h1 className="text-3xl font-semibold text-black">Returns</h1>

                <div className="mt-6 space-y-6">
                    <Card title="General policy">
                        <p>
                            We want you to be confident before you buy. If you are unsure about fit or compatibility,{" "}
                            <Link href="/contact" className="text-black underline underline-offset-4">
                                contact us
                            </Link>{" "}
                            first and we will help you confirm your setup.
                        </p>
                    </Card>

                    <Card title="Eligible returns">
                        <p>
                            In-stock items may be returned within 30 days of delivery if unused or lightly installed and removed without damage, and in original condition. Returned items are inspected prior to refund.
                        </p>
                        <p className="mt-3">
                            Return shipping is the buyer’s responsibility unless the item arrived damaged or we shipped the wrong item.
                        </p>
                    </Card>

                    <Card title="Non-returnable conditions">
                        <p>
                            Returns may be declined if the item shows signs of use, has been modified, is missing parts, or was damaged due
                            to improper installation or misuse.
                        </p>
                    </Card>

                    <Card title="Damaged or defective">
                        <p>
                            If something arrives damaged or defective, contact us within 5 days of delivery and include photos of the
                            packaging and the product. We will troubleshoot and, if needed, repair, replace, or refund.
                        </p>
                    </Card>

                    <Card title="How to start a return">
                        <p>
                            Email <a href="mailto:support@parallelbeam.com">support@parallelbeam.com</a> with your order number and a short description of the issue. If applicable, include photos. We will
                            reply with next steps.
                        </p>
                    </Card>
                </div>
            </div>
        </Container>
    );
}