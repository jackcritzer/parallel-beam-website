// app/(store)/cart/page.tsx
"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Container from "@/app/components/ui/Container";
import { formatMoney } from "@/app/lib/utils/money";

export default function CartPage() {
    async function updateLine(lineId: string, quantity: number) {
        const res = await fetch("/api/shopify/cart/update", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lineId, quantity }),
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    }

    async function removeLine(lineId: string) {
        const res = await fetch("/api/shopify/cart/remove", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lineId }),
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    }

    const [cart, setCart] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [busyLineIds, setBusyLineIds] = useState<Record<string, boolean>>({});
    const [draftQty, setDraftQty] = useState<Record<string, string>>({});

    function setBusy(lineId: string, busy: boolean) {
        setBusyLineIds((prev) => ({ ...prev, [lineId]: busy }));
    }

    function emitCartUpdated() {
        window.dispatchEvent(new Event("pb:cart-updated"));
    }

    useEffect(() => {
        async function load() {
            const res = await fetch("/api/shopify/cart/get", { cache: "no-store" as any });
            const data = await res.json();
            setCart(data.cart);
            setLoading(false);
        }
        load();
    }, []);

    useEffect(() => {
        if (!cart?.lines?.nodes) return;

        setDraftQty((prev) => {
            const next = { ...prev };
            for (const line of cart.lines.nodes) {
                next[line.id] = String(line.quantity);
            }
            return next;
        });
    }, [cart]);

    if (loading) return <div className="p-6">Loading cart...</div>;
    if (!cart) return <div className="p-6">Unable to load cart.</div>;

    if (!cart?.lines?.nodes?.length) {
        return (
            <Container>
                <div className="rounded-3xl border border-black/10 bg-white/70 p-10 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
                    <h1 className="text-2xl font-semibold text-black">Your cart is empty</h1>
                    <p className="mt-2 text-black/70">
                        Add a product to get started. Shipping and lead time are shown before checkout.
                    </p>

                    <div className="mt-6">
                        <Link
                            href="/shop"
                            className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-black/5"
                        >
                            Browse products
                        </Link>
                    </div>
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <h1 className="text-3xl font-semibold text-black">Cart</h1>

            <div className="mt-4 space-y-3">
                {cart.lines.nodes.map((line: any) => {
                    const busy = !!busyLineIds[line.id];
                    const qty = Number(line.quantity) || 1;

                    const madeToOrder = line.merchandise?.product?.madeToOrder?.value === "true";
                    const maxAvail = line.merchandise?.quantityAvailable; // number | null
                    const atMax = !madeToOrder && typeof maxAvail === "number" && qty >= maxAvail;

                    const inputVal = draftQty[line.id] ?? String(qty);

                    async function applyQty(nextQty: number) {
                        const clamped = Math.max(1, nextQty);
                        setDraftQty((prev) => ({ ...prev, [line.id]: String(clamped) }));

                        setBusy(line.id, true);
                        try {
                            const data = await updateLine(line.id, clamped);
                            setCart(data.cart);
                            emitCartUpdated();
                            // draftQty will be re-synced by the useEffect, but this keeps it snappy
                            setDraftQty((prev) => ({ ...prev, [line.id]: String(clamped) }));
                        } catch (e) {
                            console.error(e);
                            // revert input to current server qty if something fails
                            setDraftQty((prev) => ({ ...prev, [line.id]: String(qty) }));
                        } finally {
                            setBusy(line.id, false);
                        }
                    }

                    async function handleRemove() {
                        setBusy(line.id, true);
                        try {
                            const data = await removeLine(line.id);
                            setCart(data.cart);
                            emitCartUpdated();
                            setDraftQty((prev) => {
                                const next = { ...prev };
                                delete next[line.id];
                                return next;
                            });
                        } catch (e) {
                            console.error(e);
                        } finally {
                            setBusy(line.id, false);
                        }
                    }

                    return (
                        <div
                            key={line.id}
                            className="rounded-2xl border border-black/10 bg-white/70 p-4 shadow-[0_12px_30px_rgba(0,0,0,0.06)] flex items-center justify-between gap-4"
                        >
                            {/* image */}
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-white/60">
                                {line.merchandise.image?.url ? (
                                    <Image
                                        src={line.merchandise.image.url}
                                        alt={line.merchandise.image.altText ?? line.merchandise.product.title}
                                        fill
                                        className="object-cover"
                                        sizes="80px"
                                    />
                                ) : (
                                    <div className="h-full w-full" />
                                )}
                            </div>

                            {/* details */}
                            <div className="min-w-0 flex-1 flex flex-col">
                                <div className="font-medium text-black">{line.merchandise.product.title}</div>
                                <div className="text-sm text-black/70">Variant: {line.merchandise.title}</div>
                                <div className="text-sm text-black/70">
                                    {formatMoney(line.merchandise.price.amount, line.merchandise.price.currencyCode)}
                                </div>
                            </div>

                            <div className="flex flex-col items-end">
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center rounded-xl border border-black/10 bg-white">
                                        <button
                                            disabled={busy || qty <= 1}
                                            className="h-9 w-9 rounded-l-xl text-black/70 hover:bg-black/5 disabled:opacity-40 disabled:hover:bg-transparent"
                                            onClick={() => applyQty(qty - 1)}
                                            aria-label="Decrease quantity"
                                        >
                                            –
                                        </button>

                                        <input
                                            disabled={busy}
                                            className="h-9 w-12 border-x border-black/10 bg-transparent text-center text-sm text-black outline-none disabled:opacity-50"
                                            inputMode="numeric"
                                            value={inputVal}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/[^\d]/g, "");
                                                setDraftQty((prev) => ({ ...prev, [line.id]: val }));
                                            }}
                                            onBlur={() => {
                                                const next = Math.max(1, Number(draftQty[line.id]) || qty);
                                                // If the input is already the same qty, do nothing (prevents pointless busy flash)
                                                if (next === qty) {
                                                    setDraftQty((prev) => ({ ...prev, [line.id]: String(qty) }));
                                                    return;
                                                }
                                                applyQty(next);
                                            }}
                                            aria-label="Quantity"
                                        />

                                        <button
                                            disabled={busy || atMax}
                                            className="h-9 w-9 rounded-r-xl text-black/70 hover:bg-black/5 disabled:opacity-40 disabled:hover:bg-transparent"
                                            onClick={() => applyQty(qty + 1)}
                                            aria-label="Increase quantity"
                                        >
                                            +
                                        </button>
                                        {/* {atMax ? <p className="mt-1 text-xs text-black/60">Max available reached</p> : null} */}
                                    </div>

                                    <button
                                        disabled={busy}
                                        className="h-9 rounded-xl border border-black/10 bg-white px-3 text-sm text-black/70 hover:bg-black/5 disabled:opacity-40"
                                        onClick={handleRemove}
                                    >
                                        Remove
                                    </button>
                                </div>

                                <div className="mt-2 text-xs text-black/60">
                                    {madeToOrder ? (
                                        <span>Made to order. Lead time shown on the product page.</span>
                                    ) : typeof maxAvail === "number" ? (
                                        <span>{atMax ? `Max available reached (${maxAvail}).` : `${maxAvail} available.`}</span>
                                    ) : (
                                        <span>Availability shown at checkout.</span>
                                    )}
                                </div>
                            </div>
                            {/* controls */}

                        </div>
                    );
                })}
            </div>

            <div className="mt-8 flex justify-end">
                <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white/70 p-5">
                    <div className="mt-2 flex items-center justify-between text-base font-semibold text-black">
                        <span>Total</span>
                        <span>{formatMoney(cart.cost.totalAmount.amount, cart.cost.totalAmount.currencyCode)}</span>
                    </div>

                    <p className="mt-3 text-xs text-black/60">
                        Shipping and taxes calculated at checkout. Lead time is shown on each product page.
                    </p>
                    <div className="mt-3 pt-3 border-t border-black/10 space-y-1 text-xs text-black/60">
                        <div>Secure checkout powered by Shopify.</div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1">
                            <Link href="/shipping" className="underline underline-offset-4 text-black/60 hover:text-black">Shipping</Link>
                            <Link href="/returns" className="underline underline-offset-4 text-black/60 hover:text-black">Returns</Link>
                            <Link href="/support" className="underline underline-offset-4 text-black/60 hover:text-black">Support</Link>
                        </div>
                    </div>
                    <a
                        href={cart.checkoutUrl}
                        className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-black/5"
                    >
                        Checkout
                    </a>
                </div>
            </div>
        </Container>
    );
}
