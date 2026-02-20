// app/lib/seo.ts
import type { Metadata } from "next";

const SITE_NAME = "Parallel Beam";

export function title(pageTitle?: string) {
    return pageTitle ? `${pageTitle} | ${SITE_NAME}` : SITE_NAME;
}

export function basicMetadata(pageTitle: string, description?: string): Metadata {
    return {
        title: title(pageTitle),
        ...(description ? { description } : {}),
    };
}