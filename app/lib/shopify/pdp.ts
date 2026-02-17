// lib/shopify/pdp.ts

type MetaobjectField = {
    key: string;
    type: string;
    value: string | null;
    references?: {
        nodes: MetaobjectNode[];
    } | null;
};

type MetaobjectNode = {
    id: string;
    handle: string;
    type: string;
    fields: MetaobjectField[];
};

type PdpSectionNode = MetaobjectNode;

export type SpecRow = {
    group?: string;
    label: string;
    value: string;
    note?: string;
};

export type PdpSection = {
    id: string;
    title: string;
    variant: "text" | "bullets" | "spec_table" | string;
    body?: unknown; // rich text JSON or string fallback
    bullets?: string[];
    specRows?: SpecRow[];
};

function safeJsonParse(value: string | null): unknown | undefined {
    if (!value) return undefined;
    try {
        return JSON.parse(value);
    } catch {
        return value;
    }
}

function parseStringList(value: string | null): string[] | undefined {
    if (!value) return undefined;
    const parsed = safeJsonParse(value);
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) return parsed;
    return undefined;
}

function fieldMap(fields: MetaobjectField[]) {
    const map = new Map<string, MetaobjectField>();
    for (const f of fields) map.set(f.key, f);
    return map;
}

function parseSpecRow(node: MetaobjectNode): SpecRow | null {
    const fm = fieldMap(node.fields);
    const label = fm.get("label")?.value?.trim();
    const value = fm.get("value")?.value?.trim();
    if (!label || !value) return null;

    return {
        group: fm.get("group")?.value ?? undefined,
        label,
        value,
        note: fm.get("note")?.value ?? undefined,
    };
}

export function normalizePdpSections(nodes: PdpSectionNode[] | null | undefined): PdpSection[] {
    if (!nodes?.length) return [];

    const sections: Array<PdpSection | null> = nodes.map((node) => {
        const fm = fieldMap(node.fields);

        const title = fm.get("title")?.value?.trim() || "";
        const variant = (fm.get("variant")?.value?.trim() || "text") as PdpSection["variant"];

        if (!title) return null;

        const bodyField = fm.get("body");
        const bulletsField = fm.get("bullets");
        const specRowsField = fm.get("spec_rows");

        const bullets = bulletsField ? parseStringList(bulletsField.value) : undefined;

        const specRows =
            specRowsField?.references?.nodes
                ?.filter((n) => n.type === "spec_row")
                .map(parseSpecRow)
                .filter((x): x is SpecRow => Boolean(x)) ?? undefined;

        const body = bodyField ? safeJsonParse(bodyField.value) : undefined;

        const section: PdpSection = {
            id: node.id,
            title,
            variant,
            ...(body !== undefined ? { body } : {}),
            ...(bullets?.length ? { bullets } : {}),
            ...(specRows?.length ? { specRows } : {}),
        };

        return section;
    });

    return sections.filter((s): s is PdpSection => s !== null);
}
