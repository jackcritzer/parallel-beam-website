// app/(store)/cart/page.tsx
"use client";

import { useEffect, useState } from "react";

export default function CartPage() {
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
        <div className="p-6 max-w-3xl">
            <h1 className="text-3xl font-bold">Cart</h1>

            <div className="mt-4 space-y-3">
                {cart.lines.nodes.map((line: any) => (
                    <div key={line.id} className="border rounded p-3">
                        <div className="font-medium">{line.merchandise.product.title}</div>
                        <div className="text-sm opacity-80">Variant: {line.merchandise.title}</div>
                        <div className="text-sm opacity-80">Qty: {line.quantity}</div>
                    </div>
                ))}
            </div>

            <div className="mt-6">
                <div className="text-lg">
                    Total: {cart.cost.totalAmount.amount} {cart.cost.totalAmount.currencyCode}
                </div>

                <a className="inline-block mt-3 border rounded p-2" href={cart.checkoutUrl}>
                    Checkout
                </a>
            </div>
        </div>
    );
}
