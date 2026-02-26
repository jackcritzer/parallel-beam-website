import type { Metadata } from "next";
import Link from "next/link";
import { basicMetadata } from "@/app/lib/seo";
import ContactForm from "./ui/ContactForm";
import Container from "@/app/components/ui/Container";

export const metadata: Metadata = basicMetadata(
    "Contact",
    "Questions about products, compatibility, shipping, or orders."
);

export default function ContactPage() {
    return (
        <Container>
            <div className="max-w-3xl flex flex-col justify-center">
                <h1 className="text-3xl font-semibold text-black">Contact</h1>

                <p className="mt-3 text-black/70 leading-relaxed">
                    Questions about compatibility, shipping, or your order? Send a message and we’ll get back to you.
                    If you’re on a deadline, mention it in your note.
                </p>

                <div className="mt-6 grid gap-4 rounded-2xl border border-black/10 bg-white/70 p-5">
                    <div className="text-sm text-black/70">
                        <div className="font-medium text-black">What to include (recommended)</div>
                        <ul className="mt-2 list-disc pl-5 space-y-1">
                            <li>Product name</li>
                            <li>Your machine and spindle size (if relevant)</li>
                            <li>Your material and approximate thickness</li>
                            <li>Order number (if applicable)</li>
                            <li>Photos or video if something isn’t working as expected</li>
                        </ul>
                    </div>

                    <div className="text-sm text-black/70">
                        Typical response time: <span className="font-medium text-black">1–2 business days</span>.
                    </div>

                    <div className="text-sm text-black/70">
                        Prefer email?{" "}
                        <a
                            className="text-black underline underline-offset-4"
                            href="mailto:support@parallelbeam.com"
                        >
                            support@parallelbeam.com
                        </a>
                    </div>

                    <div className="text-xs text-black/60">
                        Looking for policies?{" "}
                        <Link className="underline underline-offset-4 hover:text-black" href="/support">
                            Support
                        </Link>{" "}
                        ·{" "}
                        <Link className="underline underline-offset-4 hover:text-black" href="/shipping">
                            Shipping
                        </Link>{" "}
                        ·{" "}
                        <Link className="underline underline-offset-4 hover:text-black" href="/returns">
                            Returns
                        </Link>
                    </div>
                </div>

                <div className="mt-6">
                    <ContactForm />
                </div>
            </div>
        </Container>
    );
}