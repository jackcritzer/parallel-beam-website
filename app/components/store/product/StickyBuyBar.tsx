"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function StickyBuyBar({
    priceText,
    ctaLabel,
    directAdd,
}: {
    priceText: string;
    ctaLabel: string;
    directAdd: boolean;
}) {
    const [mounted, setMounted] = useState(false);
    const [show, setShow] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        const el = document.getElementById("purchase");
        if (!el) return;

        const obs = new IntersectionObserver(
            ([entry]) => setShow(!entry.isIntersecting),
            { threshold: 0.2 }
        );

        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    useEffect(() => {
        function checkCartState() {
            setCartOpen(document.body.dataset.cartOpen === "true");
        }

        checkCartState();

        const observer = new MutationObserver(checkCartState);
        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ["data-cart-open"],
        });

        return () => observer.disconnect();
    }, []);

    function onCta() {
        if (directAdd) {
            window.dispatchEvent(new Event("pb:quick-add"));
            return;
        }

        const el = document.getElementById("purchase");
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const absoluteTop = window.scrollY + rect.top;

        // adjust this number to taste
        const offset = 150;

        window.scrollTo({
            top: Math.max(0, absoluteTop - offset),
            behavior: "smooth",
        });
    }

    if (!mounted) return null;

    const ui = (
        <div
            className={[
                "lg:hidden fixed bottom-0 left-0 right-0 z-[99999]",
                "transition-transform duration-200",
                show && !cartOpen ? "translate-y-0" : "translate-y-full",
            ].join(" ")}
        >
            {/* Safe area + spacing from bottom */}
            <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="mx-auto max-w-6xl">
                    <div className="rounded-2xl border border-black/10 bg-white/95 backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.22)]">
                        <div className="flex items-center gap-3 px-4 py-3">
                            <div className="min-w-0">
                                <div className="text-[11px] uppercase tracking-wide text-black/50">From</div>
                                <div className="truncate text-base font-semibold text-black">{priceText}</div>
                            </div>

                            <button
                                type="button"
                                onClick={onCta}
                                className="ml-auto h-10 shrink-0 rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-black/90"
                            >
                                {ctaLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return createPortal(ui, document.body);
}