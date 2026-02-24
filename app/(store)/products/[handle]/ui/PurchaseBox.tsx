"use client";

import { useMemo, useState } from "react";
import { formatMoney } from "@/app/lib/utils/money";
import { openCartDrawer } from "@/app/lib/ui/cartDrawer";
import type { ShopifyProductVariant } from "@/app/lib/shopify/types";

type ShopifyOption = { name: string; values: string[] };

function isMeaningfulOptionName(name: string) {
    const n = name.trim().toLowerCase();
    return n !== "title" && n !== "default title";
}

export default function PurchaseBox({
    variants,
    options,
    madeToOrder,
    leadTime,
}: {
    variants: ShopifyProductVariant[];
    options: ShopifyOption[];
    madeToOrder: boolean;
    leadTime: string | null;
}) {
    const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);

    const selectedVariant = useMemo(
        () => variants.find((v) => v.id === variantId) ?? null,
        [variants, variantId]
    );

    const meaningfulOptions = useMemo(() => {
        return (options ?? []).filter((o) => isMeaningfulOptionName(o.name) && o.values.length > 1);
    }, [options]);

    // For now you have 1 option (Spindle Size). This supports that case cleanly.
    const optionLabel = meaningfulOptions[0]?.name ?? null;

    const stockLine = useMemo(() => {
        if (madeToOrder) return leadTime ? `Made to order • ${leadTime}` : "Made to order";

        const qa = selectedVariant?.quantityAvailable;
        if (typeof qa === "number") return qa > 0 ? `${qa} available` : "Out of stock";

        return "Availability varies";
    }, [madeToOrder, leadTime, selectedVariant?.quantityAvailable]);

    async function onAdd() {
        setLoading(true);
        setStatus(null);
        try {
            const res = await fetch("/api/shopify/cart/add", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ variantId, quantity: 1 }),
                cache: "no-store" as any,
            });

            const text = await res.text();
            if (!res.ok) throw new Error(text);

            setStatus("Added to cart");
            openCartDrawer();
            window.dispatchEvent(new Event("pb:cart-updated"));
        } catch (e: any) {
            setStatus(e.message || "Failed");
        } finally {
            setLoading(false);
        }
    }

    const canAdd =
        !!variantId &&
        !!selectedVariant &&
        selectedVariant.availableForSale &&
        (madeToOrder || (selectedVariant.quantityAvailable ?? 1) > 0);

    // If only one option, show just the option value (e.g., 65mm / 80mm) instead of "Spindle Size / 65mm"
    function displayVariantLabel(v: ShopifyProductVariant) {
        const so = (v as any).selectedOptions as Array<{ name: string; value: string }> | undefined;
        if (so && so.length === 1) return so[0].value;
        return v.title;
    }

    return (
        <div className="mt-4 flex flex-col gap-3">
            {/* Price directly under title */}
            {selectedVariant ? (
                <div className="text-lg font-medium text-black">
                    {formatMoney(selectedVariant.price.amount, selectedVariant.price.currencyCode)}
                </div>
            ) : null}

            {/* Availability line */}
            <div className="text-xs text-black/60">{stockLine}</div>

            {/* Dynamic option label */}
            {variants.length > 1 ? (
                <div>
                    {optionLabel ? (
                        <label className="mb-2 block text-sm font-medium text-black/70">{optionLabel}</label>
                    ) : null}

                    <select
                        className="h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-black outline-none hover:bg-black/5 focus:ring-2 focus:ring-black/10 disabled:opacity-50"
                        value={variantId}
                        onChange={(e) => setVariantId(e.target.value)}
                        disabled={loading || variants.length <= 1}
                        aria-label={optionLabel ?? "Select variant"}
                    >
                        {variants.map((v) => {
                            const soldOut = !v.availableForSale || (!madeToOrder && (v.quantityAvailable ?? 1) <= 0);
                            return (
                                <option key={v.id} value={v.id} disabled={soldOut}>
                                    {displayVariantLabel(v)}
                                    {soldOut ? " (Sold out)" : ""}
                                </option>
                            );
                        })}
                    </select>
                </div>
            ) : null}

            <button
                className="h-11 w-full rounded-xl border border-black/10 bg-black px-4 text-sm font-medium text-white hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={onAdd}
                disabled={loading || !canAdd}
            >
                {loading ? "Adding..." : "Add to cart"}
            </button>

            {status ? <div className="text-sm text-black/70">{status}</div> : null}
        </div>
    );
}