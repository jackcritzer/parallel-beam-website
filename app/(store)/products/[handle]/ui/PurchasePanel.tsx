"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { formatMoney } from "@/lib/utils/money";
import { openCartDrawer } from "@/lib/ui/cartDrawer";
import type { ShopifyMetafieldValue, ShopifyProductVariant } from "@/lib/shopify/types";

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
    includes,
    returnWindow,
    quickCompatibility
}: {
    variants: ShopifyProductVariant[];
    options: ShopifyOption[];
    madeToOrder: boolean;
    leadTime: string | null;
    includes: ShopifyMetafieldValue;
    returnWindow: ShopifyMetafieldValue;
    quickCompatibility: ShopifyMetafieldValue;
}) {
    const [variantId, setVariantId] = useState(
        variants.find(v => v.availableForSale && (madeToOrder || (v.quantityAvailable ?? 1) > 0))?.id
        ?? variants[0]?.id
        ?? ""
    );
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);

    const selectedVariant = useMemo(
        () => variants.find((v) => v.id === variantId) ?? null,
        [variants, variantId]
    );

    const meaningfulOptions = useMemo(() => {
        return (options ?? []).filter((o) => isMeaningfulOptionName(o.name));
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
        const so = v.selectedOptions;
        if (so?.length) return so.map((x) => x.value).join(" / "); // ex. 65mm / 80mm
        return v.title;
    }

    const onAdd = useCallback(async () => {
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
            console.log(e.message);
            setStatus(e.message || "Failed");
        } finally {
            setLoading(false);
        }
    }, [variantId]);

    useEffect(() => {
        function onQuickAdd() {
            const hasMultipleVariants = variants.length > 1;
            const hasMeaningful =
                (options ?? []).some((o) => {
                    const n = (o.name ?? "").trim().toLowerCase();
                    return n !== "title" && n !== "default title";
                }) && hasMultipleVariants;

            if (hasMeaningful) return;

            if (!loading && canAdd) {
                void onAdd();
            }
        }

        window.addEventListener("pb:quick-add", onQuickAdd);
        return () => window.removeEventListener("pb:quick-add", onQuickAdd);
    }, [variants.length, options, loading, canAdd, onAdd]);

    return (
        <div>
            {/* PRICE BLOCK */}
            {/* {selectedVariant ? (
                <div className="space-y-1">
                    <div className="text-3xl font-semibold tracking-tight text-black">
                        {formatMoney(selectedVariant.price.amount, selectedVariant.price.currencyCode)}
                    </div>
                </div>
            ) : null} */}

            {/* CHOOSE BLOCK */}
            {variants.length > 1 && optionLabel ? (
                <div className="mt-4 space-y-2">
                    <label className="block text-sm font-medium text-black/70">
                        {optionLabel}
                    </label>

                    <select
                        className="h-11 w-full rounded-xl border border-black/25 bg-white px-3 text-sm text-black outline-none hover:bg-black/5 focus:ring-2 focus:ring-black/10 disabled:opacity-50"
                        value={variantId}
                        onChange={(e) => setVariantId(e.target.value)}
                        disabled={loading || variants.length <= 1}
                        aria-label={optionLabel ?? "Select variant"}
                    >
                        {variants.map((v) => {
                            const soldOut =
                                !v.availableForSale ||
                                (!madeToOrder && (v.quantityAvailable ?? 1) <= 0);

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

            {/* {
                quickCompatibility?.value ? (
                    <div className="text-xs text-black/30 mt-3">{quickCompatibility.value}</div>
                ) : null
            } */}

            {/* ACTION BLOCK */}
            <div className="mt-4 space-y-2">
                <button
                    className="h-11 w-full rounded-xl border border-black/10 bg-black px-4 text-sm font-medium text-white hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={onAdd}
                    disabled={loading || !canAdd}
                >
                    {loading ? "Adding..." : "Add to cart"}
                </button>

                {/* {includes?.value ? (
                    <ul className="flex flex-col gap-1 text-xs text-black/60 !mt-5">
                        In the box: {includes.value.split(', ').map(item => {
                            return (<li key={item} className="ml-2">• {item}</li>)
                        })}
                    </ul>
                ) : null} */}

                {status ? (
                    <div className="text-xs text-black/60">{status}</div>
                ) : null}
            </div>
        </div>
    );
}