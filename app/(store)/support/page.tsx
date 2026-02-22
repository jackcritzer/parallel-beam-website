import type { Metadata } from "next";
import { basicMetadata } from "@/app/lib/seo";
import Link from "next/link";
import Container from "@/app/components/ui/Container";

export const metadata: Metadata = basicMetadata(
    "Support",
    "Product support, questions, and order help."
);

export default function SupportPage() {
    return (
        <Container>
            <div className="max-w-3xl">
                <h1 className="text-3xl font-semibold text-black">Support</h1>

                <div className="mt-6 space-y-6 text-black/70 leading-relaxed">
                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Before you buy</h2>
                        <p className="mt-2">
                            If you’re unsure about compatibility or use-case, contact us first. We’d rather help you choose the right
                            solution than have you guess.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">What to include</h2>
                        <ul className="mt-2 list-disc pl-5 space-y-1">
                            <li>Order number (if you have one)</li>
                            <li>Product name</li>
                            <li>Your use-case + material/setup details</li>
                            <li>Photos/video if something isn’t working as expected</li>
                        </ul>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Response time</h2>
                        <p className="mt-2">
                            We typically respond within 1–2 business days. If you’re on a deadline, say so in your message.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
                        <h2 className="text-lg font-semibold text-black">Contact</h2>
                        <p className="mt-2">
                            Use the contact form on the home page or jump to it here:{" "}
                            <Link href="/contact" className="text-black underline underline-offset-4">
                                Contact us
                            </Link>
                            .
                        </p>
                    </section>
                </div>
            </div>
        </Container>
    );
}