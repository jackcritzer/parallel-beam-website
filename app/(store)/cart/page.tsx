// app/(store)/cart/page.tsx
"use client";
import Image from "next/image";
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

    useEffect(() => {
        async function load() {
            const res = await fetch("/api/shopify/cart/get", { cache: "no-store" as any });
            const data = await res.json();
            setCart(data.cart);
            setLoading(false);
        }
        load();
    }, []);

    if (loading) return <div className="p-6">Loading cart...</div>;
    if (!cart) return <div className="p-6">Cart is empty.</div>;

    return (
        <Container>
            <h1 className="text-3xl font-bold">Cart</h1>

            <div className="mt-4 space-y-3">
                {cart.lines.nodes.map((line: any) => (
                    <div key={line.id} className="border rounded p-3 flex items-center justify-between gap-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/5">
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
                        <div className="min-w-0 flex-1 flex justify-start flex-col">
                            <div className="font-medium">{line.merchandise.product.title}</div>
                            <div className="text-sm opacity-80">Variant: {line.merchandise.title}</div>
                            <div className="text-sm opacity-80">
                                {formatMoney(line.merchandise.price.amount, line.merchandise.price.currencyCode)} {line.merchandise.price.currencyCode}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* - button */}
                            <button
                                className="border rounded px-2 py-1"
                                onClick={async () => {
                                    const nextQty = Math.max(0, Number(line.quantity) - 1);
                                    try {
                                        if (nextQty === 0) {
                                            const data = await removeLine(line.id);
                                            setCart(data.cart);
                                            window.dispatchEvent(new Event("pb:cart-updated"));
                                        } else {
                                            const data = await updateLine(line.id, nextQty);
                                            setCart(data.cart);
                                            window.dispatchEvent(new Event("pb:cart-updated"));
                                        }
                                    } catch (e) {
                                        console.error(e);
                                    }
                                }}
                                aria-label="Decrease quantity"
                            >
                                –
                            </button>

                            {/* numeric input */}
                            <input
                                className="w-16 border rounded p-1 text-center"
                                inputMode="numeric"
                                value={line.quantity}
                                onChange={(e) => {
                                    // update local UI immediately for responsiveness
                                    const val = e.target.value.replace(/[^\d]/g, "");
                                    const qty = val === "" ? 0 : Number(val);

                                    // create a shallow clone update so the input reflects changes without waiting
                                    setCart((prev: any) => {
                                        if (!prev) return prev;
                                        const nodes = prev.lines.nodes.map((n: any) =>
                                            n.id === line.id ? { ...n, quantity: qty } : n
                                        );
                                        return { ...prev, lines: { ...prev.lines, nodes } };
                                    });
                                }}
                                onBlur={async () => {
                                    try {
                                        const qty = Number(line.quantity);
                                        if (!Number.isFinite(qty) || qty < 0) return;

                                        if (qty === 0) {
                                            const data = await removeLine(line.id);
                                            setCart(data.cart);
                                        } else {
                                            const data = await updateLine(line.id, qty);
                                            setCart(data.cart);
                                        }
                                    } catch (e) {
                                        console.error(e);
                                        // optional: re-fetch cart if you want to recover
                                    }
                                }}
                                aria-label="Quantity"
                            />

                            {/* + button */}
                            <button
                                className="border rounded px-2 py-1"
                                onClick={async () => {
                                    const nextQty = Number(line.quantity) + 1;
                                    try {
                                        const data = await updateLine(line.id, nextQty);
                                        setCart(data.cart);
                                    } catch (e) {
                                        console.error(e);
                                    }
                                }}
                                aria-label="Increase quantity"
                            >
                                +
                            </button>

                            {/* remove */}
                            <button
                                className="border rounded px-3 py-1"
                                onClick={async () => {
                                    try {
                                        const data = await removeLine(line.id);
                                        setCart(data.cart);
                                    } catch (e) {
                                        console.error(e);
                                    }
                                }}
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-6 flex flex-col items-end">
                <div className="text-lg">
                    Total: {formatMoney(cart.cost.totalAmount.amount, cart.cost.totalAmount.currencyCode)} {cart.cost.totalAmount.currencyCode}
                </div>

                <a className="inline-block mt-3 border rounded p-2 max-w-fit" href={cart.checkoutUrl}>
                    Checkout
                </a>
            </div>
        </Container>
    );
}
