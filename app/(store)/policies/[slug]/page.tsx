import fs from "node:fs";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import Card from "@/app/components/ui/Card";

const ALLOWED = new Set(["returns", "privacy", "terms", "shipping"]);

function titleFor(slug: string) {
    switch (slug) {
        case "returns":
            return "Return Policy";
        case "privacy":
            return "Privacy Policy";
        case "terms":
            return "Terms of Service";
        case "shipping":
            return "Shipping Policy";
        default:
            return slug;
    }
}

export default async function PolicyPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    if (!ALLOWED.has(slug)) return notFound();

    const filePath = path.join(process.cwd(), "content", "policies", `${slug}.md`);

    if (!fs.existsSync(filePath)) return notFound();

    const md = fs.readFileSync(filePath, "utf8");

    return (
        <main className="mx-auto w-full max-w-3xl px-4 py-10">
            <Card title={titleFor(slug)}>
                <div className="prose prose-zinc mt-6 max-w-none prose-headings:scroll-mt-24 prose-h2:mt-8 prose-h2:mb-2 prose-p:leading-7">
                    <ReactMarkdown>{md}</ReactMarkdown>
                </div>
            </Card>

        </main>
    );
}

export function generateStaticParams() {
    return Array.from(ALLOWED).map((slug) => ({ slug }));
}