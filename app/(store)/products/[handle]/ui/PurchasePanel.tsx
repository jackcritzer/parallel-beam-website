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

export default function PurchasePanel({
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

    const optionLabel = meaningfulOptions[0]?.name ?? null;

    const stockLine = useMemo(() => {
        if (madeToOrder) return leadTime ? `Made to order • ${leadTime}` : "Made to order";
        const qa = selectedVariant?.quantityAvailable;
        if (typeof qa === "number") return qa > 0 ? `${qa} available` : "Out of stock";
        return "Availability varies";
    }, [madeToOrder, leadTime, selectedVariant?.quantityAvailable]);

    const canAdd =
        !!variantId &&
        !!selectedVariant &&
        selectedVariant.availableForSale &&
        (madeToOrder || (selectedVariant.quantityAvailable ?? 1) > 0);

    function displayVariantLabel(v: ShopifyProductVariant) {
        const so = (v as any).selectedOptions as Array<{ name: string; value: string }> | undefined;
        if (so && so.length === 1) return so[0].value; // 65mm / 80mm
        return v.title;
    }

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

    return (
        <div className="mt-5">
            {/* Price: directly under title/description block */}
            {selectedVariant ? (
                <div className="mt-4 text-3xl font-semibold tracking-tight text-black">
                    {formatMoney(selectedVariant.price.amount, selectedVariant.price.currencyCode)}
                </div>
            ) : null}

            {/* Availability line right under price */}
            <div className="text-xs text-black/50 mt-3">{stockLine}</div>

            {/* Option label + dropdown */}
            {variants.length > 1 ? (
                <div className="mt-5">
                    {optionLabel ? (
                        <label className="mb-2 block text-sm font-medium text-black/70">{optionLabel}</label>
                    ) : null}

                    <select
                        className="h-11 w-full rounded-xl border border-black/25 bg-white px-3 text-sm text-black outline-none hover:bg-black/5 focus:ring-2 focus:ring-black/10 disabled:opacity-50"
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

            {/* Button */}
            <button
                className="mt-4 h-11 w-full rounded-xl border border-black/10 bg-black px-4 text-sm font-medium text-white hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={onAdd}
                disabled={loading || !canAdd}
            >
                {loading ? "Adding..." : "Add to cart"}
            </button>

            {status ? <div className="mt-3 text-sm text-black/70">{status}</div> : null}
        </div>
    );
}