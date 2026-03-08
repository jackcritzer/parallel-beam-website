"use client";

import { Disclosure } from "@headlessui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Bars3Icon } from "@heroicons/react/24/outline";
import Drawer from "./Drawer";
import Drawerdata from "./Drawerdata";

import { openCartDrawer } from "@/lib/ui/cartDrawer";

type NavItem = { label: string; href: string; match?: "exact" | "startsWith" };

function isActive(pathname: string, item: NavItem) {
    if (item.match === "startsWith") return pathname.startsWith(item.href);
    return pathname === item.href;
}

function linkClass(active: boolean) {
    return [
        "px-3 py-2 rounded-full text-m font-medium transition",
        active ? "text-black" : "text-black/70 hover:text-black hover:bg-black/5",
    ].join(" ");
}

function dividerClass() {
    // Visible on light header
    return "mx-3 h-6 w-px bg-black/10";
}

export default function Navbar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // Close mobile drawer on navigation so it never gets stuck open
        setIsOpen(false);
    }, [pathname]);

    // Primary = store-first
    const primaryLinks: NavItem[] = useMemo(
        () => [
            { label: "Shop", href: "/shop", match: "startsWith" },
            { label: "Support", href: "/support", match: "exact" },
            { label: "About", href: "/about", match: "exact" },
            { label: "FAQ", href: "/faq", match: "exact" },
        ],
        []
    );

    // Cart quantity badge
    const [cartQty, setCartQty] = useState<number>(0);

    useEffect(() => {
        let cancelled = false;

        async function loadCartQty() {
            try {
                const res = await fetch("/api/shopify/cart/get", { cache: "no-store" });
                const data = await res.json();
                const qty = data?.cart?.totalQuantity ?? 0;
                if (!cancelled) setCartQty(qty);
            } catch {
                // ignore
            }
        }

        loadCartQty();

        function onCartUpdated() {
            loadCartQty();
        }

        window.addEventListener("pb:cart-updated", onCartUpdated);
        return () => {
            cancelled = true;
            window.removeEventListener("pb:cart-updated", onCartUpdated);
        };
    }, [pathname]);

    return (
        <Disclosure
            as="nav"
            className="
                navbar
                fixed top-0 left-0 right-0 z-50
                h-[var(--header-h)]
                bg-[#ffffff]
                backdrop-blur-xl
                border-b border-black/10
                shadow-[0_6px_7px_rgba(0,0,0,0.06)]
            "
        >
            <>
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-full">
                    <div className="flex h-full items-center justify-between gap-4">
                        {/* LOGO */}
                        <div className="flex shrink-0 items-center">
                            <Link href="/" aria-label="Parallel Beam Home" className="flex items-center">
                                <Image
                                    src="/images/brand/LogoWithTextBlack.svg"
                                    alt="Parallel Beam"
                                    width={300}
                                    height={100}
                                    priority
                                    className="h-9 w-auto sm:h-10 lg:h-12"
                                />
                            </Link>
                        </div>

                        {/* DESKTOP LINKS */}
                        <div className="hidden lg:flex items-center justify-center flex-1">
                            <div className="flex items-center">
                                {primaryLinks.map((item, idx) => {
                                    const active = isActive(pathname, item);
                                    return (
                                        <React.Fragment key={item.href}>
                                            <Link href={item.href} className={linkClass(active)}>
                                                {item.label}
                                            </Link>
                                            {idx === 0 ? <div className={dividerClass()} /> : null}
                                        </React.Fragment>
                                    );
                                })}

                                {/* Support sublinks (small, precise) */}
                                <div className={dividerClass()} />

                                <div className="flex items-center gap-2">
                                    <Link
                                        href="/shipping"
                                        className="px-2 py-2 text-m text-black/60 hover:text-black hover:bg-black/5 rounded-full transition"
                                    >
                                        Shipping
                                    </Link>
                                    <Link
                                        href="/returns"
                                        className="px-2 py-2 text-m text-black/60 hover:text-black hover:bg-black/5 rounded-full transition"
                                    >
                                        Returns
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT SIDE: Cart button */}
                        <div className="hidden lg:flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => openCartDrawer()}
                                className="relative inline-flex items-center rounded-full border border-black/10 bg-white/70 px-4 py-2 text-m font-medium text-black hover:bg-white transition"
                                aria-label="Open cart"
                            >
                                Cart
                                {cartQty > 0 ? (
                                    <span className="ml-2 inline-flex min-w-5 items-center justify-center rounded-full border border-black/15 bg-black/5 px-2 py-0.5 text-xs text-black">
                                        {cartQty}
                                    </span>
                                ) : null}
                            </button>

                            <Link
                                href="/contact"
                                className="inline-flex items-center rounded-full border border-black/10 bg-black px-4 py-2 text-m font-medium text-white hover:bg-black/90 transition"
                            >
                                Contact
                            </Link>
                        </div>

                        {/* MOBILE: menu icon */}
                        <div className="lg:hidden">
                            <button
                                type="button"
                                onClick={() => setIsOpen(true)}
                                aria-label="Open menu"
                                className="rounded-md p-2 text-black/80 hover:text-black hover:bg-black/5"
                            >
                                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                            </button>
                        </div>

                        {/* MOBILE: drawer */}
                        <Drawer isOpen={isOpen} setIsOpen={setIsOpen}>
                            <Drawerdata />
                        </Drawer>
                    </div>
                </div>
            </>
        </Disclosure>
    );
}