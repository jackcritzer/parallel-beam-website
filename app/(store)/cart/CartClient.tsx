"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatMoney } from "@/lib/utils/money";

type CartApiResp = {
    cart: any | null;
    hasCartCookie: boolean;
};

type CartLike = { checkoutUrl?: string | null } | null | undefined;

export function checkoutUrlOnSubdomain(checkoutUrl: string | null | undefined) {
    if (!checkoutUrl) return null;
    try {
        const u = new URL(checkoutUrl);
        u.hostname = "checkout.parallelbeam.com";
        u.protocol = "https:";
        return u.toString();
    } catch {
        return null;
    }
}

export function goToCheckout(cart: CartLike) {
    const rewritten = checkoutUrlOnSubdomain(cart?.checkoutUrl);
    if (!rewritten) return; // optionally show toast
    window.location.assign(rewritten);
}

export default function CartClient() {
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

    const [cart, setCart] = useState<any | null>(null);
    const [hasCartCookie, setHasCartCookie] = useState(false);
    const [loading, setLoading] = useState(true);

    const [busyLineIds, setBusyLineIds] = useState<Record<string, boolean>>({});
    const [draftQty, setDraftQty] = useState<Record<string, string>>({});
    const [pageError, setPageError] = useState<string | null>(null);

    function setBusy(lineId: string, busy: boolean) {
        setBusyLineIds((prev) => ({ ...prev, [lineId]: busy }));
    }

    function emitCartUpdated() {
        window.dispatchEvent(new Event("pb:cart-updated"));
    }

    const anyBusy = useMemo(() => Object.values(busyLineIds).some(Boolean), [busyLineIds]);

    async function loadCart() {
        setPageError(null);
        try {
            const res = await fetch("/api/shopify/cart/get", { cache: "no-store" as any });
            const data = (await res.json()) as CartApiResp;

            setHasCartCookie(!!data.hasCartCookie);
            setCart(data.cart);
        } catch (e) {
            setPageError("Could not load cart. Please refresh.");
            setCart(null);
            setHasCartCookie(false);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;

        (async () => {
            if (cancelled) return;
            await loadCart();
        })();

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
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

    // ----- Loading state
    if (loading) {
        return (
            <div>
                <h1 className="text-3xl font-semibold text-black">Cart</h1>
                <div className="mt-4 space-y-3">
                    {[0, 1].map((i) => (
                        <div
                            key={i}
                            className="rounded-2xl border border-black/10 bg-white/70 p-4 shadow-[0_12px_30px_rgba(0,0,0,0.06)]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-20 w-20 rounded-xl border border-black/10 bg-black/5" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-1/3 rounded bg-black/5" />
                                    <div className="h-3 w-1/4 rounded bg-black/5" />
                                    <div className="h-3 w-1/5 rounded bg-black/5" />
                                </div>
                                <div className="h-9 w-40 rounded-xl bg-black/5" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // ----- No cart cookie OR no cart
    const isEmpty = !cart?.lines?.nodes?.length;

    if (isEmpty) {
        return (
            <div className="rounded-3xl border border-black/10 bg-white/70 p-10 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
                <h1 className="text-2xl font-semibold text-black">Your cart is empty</h1>
                <p className="mt-2 text-black/70">
                    {hasCartCookie
                        ? "Your cart is currently empty."
                        : "Add a product to get started. Shipping and lead time are shown before checkout."}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                        href="/shop"
                        className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black px-5 py-2 text-sm font-medium text-white hover:bg-black/90"
                    >
                        Browse products
                    </Link>

                    <Link
                        href="/support"
                        className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-black/5"
                    >
                        Support
                    </Link>
                </div>

                {pageError ? <div className="mt-4 text-sm text-red-600">{pageError}</div> : null}
            </div>
        );
    }

    // ---- Summary values (Shopify cart cost fields vary; totalAmount is always present)
    const currency = cart.cost?.totalAmount?.currencyCode ?? "USD";
    const total = cart.cost?.totalAmount?.amount ?? "0";

    // If your cart query includes subtotalAmount, we’ll display it. If not, we show "Subtotal" as total.
    const subtotalAmount = cart.cost?.subtotalAmount?.amount ?? null;

    const checkoutDisabled = anyBusy || !cart.checkoutUrl;

    return (
        <div className="overflow-y-visible">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between px-2 py-3">
                <div>
                    <h1 className="text-3xl font-semibold text-black">Cart</h1>
                    <p className="mt-2 text-sm text-black/60">
                        Lead time is shown on product pages.
                    </p>
                </div>

                <Link
                    href="/shop"
                    className="hidden sm:inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-black/5"
                >
                    Continue shopping
                </Link>
            </div>

            {pageError ? (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {pageError}
                </div>
            ) : null}

            <div className="mt-2 lg:mt-6 grid gap-6 lg:grid-cols-12 pb-6 overflow-visible">
                {/* Lines */}
                <div className="lg:col-span-8 space-y-3">
                    {cart.lines.nodes.map((line: any) => {
                        const busy = !!busyLineIds[line.id];
                        const qty = Number(line.quantity) || 1;

                        const madeToOrder = line.merchandise?.product?.madeToOrder?.value === "true";
                        const maxAvail = line.merchandise?.quantityAvailable; // number | null
                        const atMax = !madeToOrder && typeof maxAvail === "number" && qty >= maxAvail;

                        const inputVal = draftQty[line.id] ?? String(qty);

                        async function applyQty(nextQty: number) {
                            const clamped = Math.max(1, nextQty);

                            // optimistic UI
                            setDraftQty((prev) => ({ ...prev, [line.id]: String(clamped) }));

                            setBusy(line.id, true);
                            setPageError(null);
                            try {
                                const data = await updateLine(line.id, clamped);
                                setCart(data.cart);
                                emitCartUpdated();
                            } catch (e: any) {
                                console.error(e);
                                setPageError("Could not update quantity. Please try again.");
                                // revert
                                setDraftQty((prev) => ({ ...prev, [line.id]: String(qty) }));
                            } finally {
                                setBusy(line.id, false);
                            }
                        }

                        async function handleRemove() {
                            setBusy(line.id, true);
                            setPageError(null);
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
                                setPageError("Could not remove item. Please try again.");
                            } finally {
                                setBusy(line.id, false);
                            }
                        }

                        return (
                            <div
                                key={line.id}
                                className="rounded-2xl border border-black/10 bg-white/70 p-4 shadow-[0_12px_30px_rgba(0,0,0,0.06)]"
                            >
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex min-w-0 items-start gap-4">
                                        {/* image */}
                                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-white/60 sm:h-20 sm:w-20">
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
                                        <div className="min-w-0 flex-1">
                                            <div className="font-medium leading-6 text-black">
                                                {line.merchandise.product.title}
                                            </div>

                                            {line.merchandise.title !== "Default Title" ? (
                                                <div className="mt-1 text-sm text-black/70">
                                                    Variant: {line.merchandise.title}
                                                </div>
                                            ) : null}

                                            <div className="mt-1 text-sm text-black/70">
                                                {formatMoney(line.merchandise.price.amount, line.merchandise.price.currencyCode)}
                                            </div>

                                            {/* <div className="mt-2 text-xs text-black/60 sm:hidden">
                                                {madeToOrder ? (
                                                    <span>Made to order. Lead time shown on the product page.</span>
                                                ) : typeof maxAvail === "number" ? (
                                                    <span>{atMax ? `Max available reached (${maxAvail}).` : `${maxAvail} available.`}</span>
                                                ) : (
                                                    <span>Availability shown at checkout.</span>
                                                )}
                                            </div> */}
                                        </div>
                                    </div>

                                    {/* controls */}
                                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[240px] sm:items-end">
                                        <div className="flex items-center justify-between gap-2 sm:justify-end">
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
                                            </div>

                                            <button
                                                disabled={busy}
                                                className="h-9 rounded-xl border border-black/10 bg-white px-3 text-sm text-black/70 hover:bg-black/5 disabled:opacity-40"
                                                onClick={handleRemove}
                                            >
                                                Remove
                                            </button>
                                        </div>

                                        {/* <div className="hidden text-xs text-black/60 sm:block">
                                            {madeToOrder ? (
                                                <span>Made to order. Lead time shown on the product page.</span>
                                            ) : typeof maxAvail === "number" ? (
                                                <span>{atMax ? `Max available reached (${maxAvail}).` : `${maxAvail} available.`}</span>
                                            ) : (
                                                <span>Availability shown at checkout.</span>
                                            )}
                                        </div> */}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Summary */}
                <div className="lg:col-span-4">
                    <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)] rounded-2xl border border-black/10 bg-white/70 p-5">
                        <div className="text-sm font-semibold text-black">Summary</div>

                        <div className="mt-4 space-y-2 text-sm text-black/70">
                            <div className="flex items-center justify-between">
                                <span>Subtotal</span>
                                <span className="text-black">
                                    {subtotalAmount
                                        ? formatMoney(subtotalAmount, currency)
                                        : formatMoney(total, currency)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span>Shipping</span>
                                <span className="text-black/60 text-xs">Calculated at checkout</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span>Tax</span>
                                <span className="text-black/60 text-xs">Calculated at checkout</span>
                            </div>

                            <div className="pt-3 mt-3 border-t border-black/10 flex items-center justify-between font-semibold text-black">
                                <span>Total</span>
                                <span>{formatMoney(total, currency)}</span>
                            </div>
                        </div>

                        <p className="mt-3 text-xs text-black/60">
                            Secure checkout powered by Shopify.
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                            <Link href="/shipping" className="underline underline-offset-4 text-black/60 hover:text-black">
                                Shipping
                            </Link>
                            <Link href="/returns" className="underline underline-offset-4 text-black/60 hover:text-black">
                                Returns
                            </Link>
                            <Link href="/support" className="underline underline-offset-4 text-black/60 hover:text-black">
                                Support
                            </Link>
                        </div>

                        <button
                            onClick={() => goToCheckout(cart)}
                            /* href={cart.checkoutUrl} */
                            aria-disabled={checkoutDisabled}
                            className={[
                                "mt-6 inline-flex w-full items-center justify-center rounded-full border border-black/10 px-5 py-2 text-sm font-medium transition",
                                checkoutDisabled
                                    ? "bg-black/5 text-black/40 cursor-not-allowed"
                                    : "bg-black text-white hover:bg-black/90",
                            ].join(" ")}
                        /* onClick={(e) => {
                            if (checkoutDisabled) e.preventDefault();
                        }} */
                        >
                            {anyBusy ? "Updating…" : "Checkout"}
                        </button>

                        {/* <div className="mt-3 sm:hidden">
                            <Link
                                href="/shop"
                                className="inline-flex w-full items-center justify-center rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-black/5"
                            >
                                Continue shopping
                            </Link>
                        </div> */}
                    </div>
                </div>
            </div>
        </div>
    );
}