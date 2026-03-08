// app/components/store/CartDrawer.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatMoney } from "@/app/lib/utils/money";
import { closeCartDrawer, onCartDrawerClose, onCartDrawerOpen } from "@/app/lib/ui/cartDrawer";

type CartLine = {
    id: string;
    quantity: number;
    merchandise: {
        title: string;
        price: { amount: string; currencyCode: string };
        image?: { url: string; altText?: string | null } | null;
        product: { title: string; handle: string };
    };
};

type Cart = {
    id: string;
    checkoutUrl: string;
    totalQuantity: number;
    cost: { totalAmount: { amount: string; currencyCode: string } };
    lines: { nodes: CartLine[] };
};

export default function CartDrawer() {
    const [open, setOpen] = useState(false);
    const [cart, setCart] = useState<Cart | null>(null);
    const [loading, setLoading] = useState(false);

    // Per-line busy state so controls don't glitch
    const [busyLineIds, setBusyLineIds] = useState<Record<string, boolean>>({});

    function setBusy(lineId: string, busy: boolean) {
        setBusyLineIds((prev) => ({ ...prev, [lineId]: busy }));
    }

    function emitCartUpdated() {
        window.dispatchEvent(new Event("pb:cart-updated"));
    }

    async function loadCart() {
        setLoading(true);
        try {
            const res = await fetch("/api/shopify/cart/get", { cache: "no-store" });
            const data = await res.json();
            setCart(data?.cart ?? null);
        } catch {
            setCart(null);
        } finally {
            setLoading(false);
        }
    }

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

    async function applyQty(lineId: string, nextQty: number) {
        const clamped = Math.max(1, nextQty);

        setBusy(lineId, true);

        // Optimistic UI for snappy feel
        setCart((prev) => {
            if (!prev) return prev;
            const nodes = prev.lines.nodes.map((n) => (n.id === lineId ? { ...n, quantity: clamped } : n));
            return { ...prev, lines: { ...prev.lines, nodes } };
        });

        try {
            const data = await updateLine(lineId, clamped);
            setCart(data.cart);
            emitCartUpdated();
        } catch (e) {
            console.error(e);
            // Recover by reloading cart from server
            await loadCart();
        } finally {
            setBusy(lineId, false);
        }
    }

    async function handleRemove(lineId: string) {
        setBusy(lineId, true);

        // Optimistic remove (optional, but reduces blink further)
        setCart((prev) => {
            if (!prev) return prev;
            const nodes = prev.lines.nodes.filter((n) => n.id !== lineId);
            return { ...prev, lines: { ...prev.lines, nodes } };
        });

        try {
            const data = await removeLine(lineId);
            setCart(data.cart);
            emitCartUpdated();
        } catch (e) {
            console.error(e);
            await loadCart();
        } finally {
            setBusy(lineId, false);
        }
    }

    // Open/close via global events
    useEffect(() => {
        const offOpen = onCartDrawerOpen(() => {
            setOpen(true);
            loadCart();
        });
        const offClose = onCartDrawerClose(() => setOpen(false));
        return () => {
            offOpen();
            offClose();
        };
    }, []);

    // Escape closes
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        if (!open) return;
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    useEffect(() => {
        document.body.dataset.cartOpen = open ? "true" : "false";

        return () => {
            delete document.body.dataset.cartOpen;
        };
    }, [open]);

    const hasLines = !!cart?.lines?.nodes?.length;

    const totalLabel = useMemo(() => {
        if (!cart) return "";
        return formatMoney(cart.cost.totalAmount.amount, cart.cost.totalAmount.currencyCode);
    }, [cart]);

    return (
        <>
            {/* Backdrop */}
            <div
                className={[
                    "fixed inset-0 z-[60] transition",
                    open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
                ].join(" ")}
                onClick={() => setOpen(false)}
            >
                <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />
            </div>

            {/* Panel */}
            <aside
                className={[
                    "fixed right-0 top-0 z-[61] h-full w-full max-w-md transform transition",
                    open ? "translate-x-0" : "translate-x-full",
                ].join(" ")}
                aria-hidden={!open}
            >
                <div className="h-full border-l border-black/10 bg-[#fffffffa] shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
                        <div className="text-base font-semibold text-black">Cart</div>
                        <button
                            className="rounded-full border border-black/10 bg-white px-3 py-1 text-sm text-black/70 hover:bg-black/5"
                            onClick={() => {
                                setOpen(false);
                                closeCartDrawer();
                            }}
                        >
                            Close
                        </button>
                    </div>

                    <div className="h-[calc(100%-64px)] flex flex-col">
                        {/* Body */}
                        <div className="flex-1 overflow-auto px-5 py-4">
                            {loading ? (
                                <div className="text-sm text-black/60">Loading…</div>
                            ) : !hasLines ? (
                                <div className="rounded-2xl border border-black/10 bg-white/70 p-4">
                                    <div className="text-sm font-medium text-black">Your cart is empty</div>
                                    <div className="mt-1 text-sm text-black/60">Add a product to get started.</div>
                                    <Link
                                        href="/shop"
                                        className="mt-3 inline-flex rounded-full border border-black/10 bg-white px-4 py-2 text-sm text-black hover:bg-black/5"
                                        onClick={() => setOpen(false)}
                                    >
                                        Browse products
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {cart!.lines.nodes.map((line) => {
                                        const busy = !!busyLineIds[line.id];
                                        const qty = Number(line.quantity) || 1;

                                        return (
                                            <div
                                                key={line.id}
                                                className="rounded-2xl border border-black/10 bg-white/70 p-3 shadow-[0_10px_25px_rgba(0,0,0,0.06)]"
                                            >
                                                <div className="flex gap-3">
                                                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-white">
                                                        {line.merchandise.image?.url ? (
                                                            <Image
                                                                src={line.merchandise.image.url}
                                                                alt={line.merchandise.image.altText ?? line.merchandise.product.title}
                                                                fill
                                                                className="object-cover"
                                                                sizes="64px"
                                                            />
                                                        ) : null}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <Link
                                                            href={`/products/${line.merchandise.product.handle}`}
                                                            className="block text-sm font-semibold text-black hover:underline"
                                                            onClick={() => setOpen(false)}
                                                        >
                                                            {line.merchandise.product.title}
                                                        </Link>

                                                        <div className="mt-0.5 text-xs text-black/60">{line.merchandise.title}</div>

                                                        <div className="mt-1 text-sm text-black/70">
                                                            {formatMoney(line.merchandise.price.amount, line.merchandise.price.currencyCode)}
                                                        </div>

                                                        {/* Controls */}
                                                        <div className="mt-3 flex items-center justify-between">
                                                            <div className="flex items-center rounded-xl border border-black/10 bg-white">
                                                                <button
                                                                    disabled={busy || qty <= 1}
                                                                    className="h-9 w-9 rounded-l-xl text-black/70 hover:bg-black/5 disabled:opacity-40 disabled:hover:bg-transparent"
                                                                    onClick={() => applyQty(line.id, qty - 1)}
                                                                    aria-label="Decrease quantity"
                                                                >
                                                                    –
                                                                </button>

                                                                <div className="h-9 w-10 border-x border-black/10 flex items-center justify-center text-sm text-black">
                                                                    {qty}
                                                                </div>

                                                                <button
                                                                    disabled={busy}
                                                                    className="h-9 w-9 rounded-r-xl text-black/70 hover:bg-black/5 disabled:opacity-40 disabled:hover:bg-transparent"
                                                                    onClick={() => applyQty(line.id, qty + 1)}
                                                                    aria-label="Increase quantity"
                                                                >
                                                                    +
                                                                </button>
                                                            </div>

                                                            <button
                                                                disabled={busy}
                                                                className="h-9 rounded-xl border border-black/10 bg-white px-3 text-sm text-black/70 hover:bg-black/5 disabled:opacity-40"
                                                                onClick={() => handleRemove(line.id)}
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {hasLines ? (
                            <div className="border-t border-black/10 px-5 py-4">
                                <div className="flex items-center justify-between text-sm font-semibold text-black">
                                    <span>Total</span>
                                    <span>{totalLabel}</span>
                                </div>

                                <div className="mt-2 text-xs text-black/60">Shipping and taxes calculated at checkout.</div>
                                <div className="mt-3 pt-3 border-t border-black/10 space-y-1 text-xs text-black/60">
                                    <div>Secure checkout powered by Shopify.</div>
                                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                                        <Link href="/shipping" className="underline underline-offset-4 text-black/60 hover:text-black">Shipping</Link>
                                        <Link href="/returns" className="underline underline-offset-4 text-black/60 hover:text-black">Returns</Link>
                                        <Link href="/support" className="underline underline-offset-4 text-black/60 hover:text-black">Support</Link>
                                    </div>
                                </div>
                                <div className="mt-4 grid gap-2">
                                    <a
                                        href={cart!.checkoutUrl}
                                        className="inline-flex h-11 w-full items-center justify-center rounded-full border border-black/10 bg-black px-5 text-sm font-medium text-white hover:bg-black/90"
                                    >
                                        Checkout
                                    </a>
                                    <Link
                                        href="/cart"
                                        className="inline-flex h-11 w-full items-center justify-center rounded-full border border-black/10 bg-white px-5 text-sm font-medium text-black hover:bg-black/5"
                                        onClick={() => setOpen(false)}
                                    >
                                        View cart
                                    </Link>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            </aside>
        </>
    );
}