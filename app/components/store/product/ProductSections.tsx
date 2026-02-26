// components/product/ProductSections.tsx
import type { PdpSection, SpecRow } from "@/lib/shopify/pdp";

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
        <section className="mt-8 rounded-2xl border border-black/10 bg-white/70 backdrop-blur px-5 py-4">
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
        <div className="space-y-6">
            {groups.map(([group, groupRows]) => (
                <div key={group}>
                    <div className="text-xs uppercase tracking-wide opacity-60">{group}</div>

                    <div className="mt-2 divide-y divide-black/5 rounded-xl border border-black/5 bg-white/60">
                        {groupRows.map((r) => (
                            <div key={`${group}-${r.label}-${r.value}`} className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 px-4 py-3">
                                <div className="text-sm opacity-70">{r.label}</div>
                                <div className="text-sm">
                                    <div className="opacity-90">{r.value}</div>
                                    {isNonEmptyString(r.note) && <div className="mt-1 text-xs opacity-60">{r.note}</div>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ProductSections({ sections }: { sections: PdpSection[] }) {
    if (!sections.length) return null;

    return (
        <div className="w-full">
            {sections.map((s) => {
                if (s.variant === "bullets" && s.bullets?.length) {
                    return (
                        <SurfaceCard key={s.id} title={s.title}>
                            <ul className="list-disc pl-5 space-y-1 text-sm leading-6 opacity-90">
                                {s.bullets.map((b) => (
                                    <li key={b}>{b}</li>
                                ))}
                            </ul>
                        </SurfaceCard>
                    );
                }

                if (s.variant === "spec_table" && s.specRows?.length) {
                    return (
                        <SurfaceCard key={s.id} title={s.title}>
                            <SpecTable rows={s.specRows} />
                        </SurfaceCard>
                    );
                }

                // default: text
                return (
                    <SurfaceCard key={s.id} title={s.title}>
                        {renderRichText(s.body)}
                    </SurfaceCard>
                );
            })}
        </div>
    );
}
