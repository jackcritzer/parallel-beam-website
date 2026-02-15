"use client";

import { useState } from "react";

export default function AddToCart({
    variants,
}: {
    variants: Array<{ id: string; title: string; availableForSale: boolean }>;
}) {
    const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);

    async function onAdd() {
        setLoading(true);
        setStatus(null);
        try {
            const res = await fetch("/api/shopify/cart/add", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ variantId, quantity: 1 }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text);
            }

            setStatus("Added to cart");
        } catch (e: any) {
            setStatus(e.message || "Failed");
        } finally {
            setLoading(false);
            window.dispatchEvent(new Event("pb:cart-updated"));
        }
    }

    return (
        <div className="mt-4 flex flex-col gap-3 max-w-sm">
            <select
                className="border rounded p-2"
                value={variantId}
                onChange={e => setVariantId(e.target.value)}
            >
                {variants.map(v => (
                    <option key={v.id} value={v.id} disabled={!v.availableForSale}>
                        {v.title} {!v.availableForSale ? "(Sold out)" : ""}
                    </option>
                ))}
            </select>

            <button
                className="border rounded p-2"
                onClick={onAdd}
                disabled={loading || !variantId}
            >
                {loading ? "Adding..." : "Add to cart"}
            </button>

            {status ? <div className="text-sm opacity-80">{status}</div> : null}
        </div>
    );
}
