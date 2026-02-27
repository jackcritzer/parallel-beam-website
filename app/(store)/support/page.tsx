// app/(store)/support/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { basicMetadata } from "@/app/lib/seo";
import Container from "@/app/components/ui/Container";

export const metadata: Metadata = basicMetadata(
    "Support",
    "Support information and product guides for Parallel Beam."
);

function Card({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
            <h2 className="text-lg font-semibold text-black">{title}</h2>
            <div className="mt-2 text-black/70 leading-relaxed">{children}</div>
        </section>
    );
}

export default function SupportPage() {
    return (
        <Container>
            <div className="max-w-3xl">
                <h1 className="text-3xl font-semibold text-black">Support</h1>

                <div className="mt-6 space-y-6">
                    <Card title="Product guides">
                        <p className="text-sm">
                            Find installation, operation, and troubleshooting guides for Parallel Beam products.
                        </p>

                        <div className="mt-4 grid gap-3">
                            <Link
                                href="/support/vacuum-hold-down-system"
                                className="group rounded-xl border border-black/10 bg-white px-4 py-3 hover:bg-black/5"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <div className="text-sm font-medium text-black">Vacuum Pressure Foot</div>
                                        <div className="mt-0.5 text-xs text-black/60">
                                            Quick Start (PDF) + Full Installation & Operation Guide
                                        </div>
                                    </div>
                                    <div className="text-xs text-black/60 group-hover:text-black">Open</div>
                                </div>
                            </Link>
                        </div>
                    </Card>

                    <Card title="Before you buy">
                        <p className="text-sm">
                            If you are unsure about compatibility or use-case, contact us first. We would rather help you choose the right
                            solution than have you guess.
                        </p>
                    </Card>

                    <Card title="What to include">
                        <ul className="list-disc pl-5 space-y-1 text-sm leading-6 text-black/70">
                            <li>Order number (if you have one)</li>
                            <li>Product name</li>
                            <li>Your setup and material details</li>
                            <li>Photos or video if something is not working as expected</li>
                        </ul>
                    </Card>

                    <Card title="Response time">
                        <p className="text-sm">
                            We typically respond within 1–2 business days. If you are on a deadline, say so in your message.
                        </p>
                    </Card>

                    <Card title="Contact">
                        <p className="text-sm">
                            Use the contact form here:{" "}
                            <Link href="/contact" className="text-black underline underline-offset-4">
                                Contact us
                            </Link>
                            .
                        </p>
                    </Card>
                </div>
            </div>
        </Container>
    );
}