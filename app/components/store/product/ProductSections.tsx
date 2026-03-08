import type { PdpSection, SpecRow } from "@/lib/shopify/pdp";
import CollapsibleSection from "@/app/components/store/product/CollapsibleSection";

function isNonEmptyString(v: unknown): v is string {
    return typeof v === "string" && v.trim().length > 0;
}

// Minimal Shopify rich text renderer (paragraph + list)
function renderRichText(value: unknown) {
    if (!value) return null;
    if (typeof value === "string") {
        return <p className="text-sm leading-6 opacity-90 whitespace-pre-line">{value}</p>;
    }

    const root = value as any;
    const children = root?.children;
    if (!Array.isArray(children)) {
        return <p className="text-sm leading-6 opacity-90">{String(value)}</p>;
    }

    return (
        <div className="space-y-2">
            {children.map((node: any, idx: number) => {
                if (node.type === "paragraph" && Array.isArray(node.children)) {
                    const text = node.children.map((c: any) => c.value ?? "").join("");
                    if (!text.trim()) return null;
                    return (
                        <p key={idx} className="text-sm leading-6 opacity-90">
                            {text}
                        </p>
                    );
                }

                if (node.type === "list" && Array.isArray(node.children)) {
                    return (
                        <ul key={idx} className="list-disc pl-5 text-sm leading-6 opacity-90 space-y-1">
                            {node.children.map((li: any, liIdx: number) => {
                                const t =
                                    li?.children?.[0]?.children?.map((c: any) => c.value ?? "").join("") ??
                                    li?.children?.map((c: any) => c.value ?? "").join("") ??
                                    "";
                                return t.trim() ? <li key={liIdx}>{t}</li> : null;
                            })}
                        </ul>
                    );
                }

                return null;
            })}
        </div>
    );
}

function SurfaceCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="mt-6 rounded-2xl border border-black/10 bg-white/70 backdrop-blur px-4 py-3 lg:px-5 lg:py-4">
            <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
            <div className="mt-3">{children}</div>
        </section>
    );
}

function groupSpecRows(rows: SpecRow[]) {
    const map = new Map<string, SpecRow[]>();
    for (const r of rows) {
        const key = r.group?.trim() || "Specs";
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(r);
    }
    return Array.from(map.entries());
}

function SpecTable({ rows }: { rows: SpecRow[] }) {
    const groups = groupSpecRows(rows);

    return (
        <div className="space-y-5 lg:space-y-6">
            {groups.map(([group, groupRows]) => (
                <div key={group}>
                    <div className="text-xs uppercase tracking-wide opacity-60">{group}</div>

                    <div className="mt-2 divide-y divide-black/5 rounded-xl border border-black/5 bg-white/60">
                        {groupRows.map((r) => (
                            <div
                                key={`${group}-${r.label}-${r.value}`}
                                className="grid grid-cols-1 gap-2 px-3 py-3 lg:px-4 lg:py-3 sm:grid-cols-[220px_1fr]"
                            >
                                <div className="text-xs lg:text-sm opacity-70">{r.label}</div>
                                <div className="text-sm">
                                    <div className="opacity-90">{r.value}</div>
                                    {isNonEmptyString(r.note) && (
                                        <div className="mt-1 text-xs opacity-60">{r.note}</div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

function renderFaqBullets(bullets: string[]) {
    return (
        <div className="space-y-4">
            {bullets.map((item) => {
                const qIndex = item.indexOf("?");
                const hasQuestion = qIndex !== -1;

                if (!hasQuestion) {
                    return (
                        <div
                            key={item}
                            className="border-l-2 border-black/15 pl-4 text-sm leading-6 text-black/80"
                        >
                            {item}
                        </div>
                    );
                }

                const question = item.slice(0, qIndex + 1).trim();
                const answer = item.slice(qIndex + 1).trim();

                return (
                    <div
                        key={item}
                        className="border-l-2 border-black/15 pl-4 py-1"
                    >
                        <div className="text-sm font-semibold text-black">
                            {question}
                        </div>
                        {answer ? (
                            <div className="mt-1 text-sm leading-6 text-black/70">
                                {answer}
                            </div>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
}

function renderSectionContent(
    s: PdpSection,
    userManualUrl: string | null
) {
    const normalizedTitle = s.title.trim().toLowerCase();
    const isFaq = normalizedTitle === "faq";
    const isInstallation = normalizedTitle === "installation";

    let content: React.ReactNode;

    if (s.variant === "bullets" && s.bullets?.length) {
        if (isFaq) {
            content = renderFaqBullets(s.bullets);
        } else {
            content = (
                <ul className="pl-0 space-y-1 text-sm leading-6 opacity-90">
                    {s.bullets.map((b) => (
                        <li key={b}>✓ {b}</li>
                    ))}
                </ul>
            );
        }
    } else if (s.variant === "spec_table" && s.specRows?.length) {
        content = <SpecTable rows={s.specRows} />;
    } else {
        content = renderRichText(s.body);
    }

    return (
        <>
            {content}

            {isInstallation && userManualUrl ? (
                <div className="mt-4 border-t border-black/5 pt-4">
                    <div className="text-sm text-black/70">
                        Need more detail?
                    </div>
                    <a
                        href={userManualUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-black underline underline-offset-4"
                    >
                        Download the User Manual (PDF)
                    </a>
                </div>
            ) : null}
        </>
    );
}

function isAlwaysOpenSection(title: string) {
    const normalized = title.trim().toLowerCase();
    return normalized === "why vector works" || normalized === "specifications";
}

export function ProductSections({
    sections,
    userManualUrl = null,
}: {
    sections: PdpSection[];
    userManualUrl?: string | null;
}) {
    if (!sections.length) return null;

    return (
        <div className="w-full">
            {sections.map((s) => {
                const content = renderSectionContent(s, userManualUrl);

                if (isAlwaysOpenSection(s.title)) {
                    return (
                        <SurfaceCard key={s.id} title={s.title}>
                            {content}
                        </SurfaceCard>
                    );
                }

                return (
                    <CollapsibleSection key={s.id} title={s.title}>
                        {content}
                    </CollapsibleSection>
                );
            })}
        </div>
    );
}