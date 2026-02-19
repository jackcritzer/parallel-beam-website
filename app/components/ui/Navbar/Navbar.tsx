"use client";

import { Disclosure } from "@headlessui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Bars3Icon } from "@heroicons/react/24/outline";
import Drawer from "./Drawer";
import Drawerdata from "./Drawerdata";
import Contactusform from "./Contactus";
import ThemeToggle from "./ThemeToggle";

import { openCartDrawer } from "@/app/lib/ui/cartDrawer";

type NavItem = { label: string; href: string; match?: "exact" | "startsWith" };

function isActive(pathname: string, item: NavItem) {
    if (item.match === "startsWith") return pathname.startsWith(item.href);
    return pathname === item.href;
}

function linkClass(active: boolean) {
    // match your styling conventions while adding an "active" state
    return [
        "px-3 py-4 rounded-md text-lg font-medium transition",
        active ? "text-black" : "text-black/80 hover:text-black",
    ].join(" ");
}

const Navbar = () => {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    // Marketing pages: these should be real routes so they work everywhere
    const primaryLinks: NavItem[] = useMemo(
        () => [
            { label: "About Us", href: "/about", match: "exact" },
            { label: "Services", href: "/services", match: "exact" },
            { label: "FAQ", href: "/faq", match: "exact" },
        ],
        []
    );

    // Store links
    const storeLinks: NavItem[] = useMemo(
        () => [
            { label: "Shop", href: "/shop", match: "startsWith" },
            { label: "Cart", href: "/cart", match: "exact" },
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
        bg-[#ffffffc9]
        backdrop-blur-xl
        border-b border-white/10
        shadow-[0_8px_20px_rgba(0,0,0,0.15)]
        dark:shadow-[0_8px_20px_rgba(0,0,0,0.08)]
      "
        >
            <>
                <div className="mx-auto max-w-7xl p-3 md:p-4 lg:px-8">
                    <div className="relative flex h-12 sm:h-20 items-center">
                        <div className="flex flex-1 items-center sm:justify-between">
                            {/* LOGO */}
                            <div className="font-sora flex flex-shrink-0 items-center border-right pr-[70px]">
                                <Link href="/" className="text-2xl sm:text-4xl font-semibold text-black">
                                    <Image
                                        src="/images/brand/LogoWithTextBlackMedium.svg"
                                        alt="Parallel Beam"
                                        width={250}
                                        height={60}
                                        priority
                                    />
                                </Link>
                            </div>

                            {/* DESKTOP LINKS */}
                            <div className="font-sora hidden lg:flex items-center border-right px-0 flex-1 justify-center">
                                <div className="flex items-center justify-end space-x-2">
                                    {primaryLinks.map((item) => {
                                        const active = isActive(pathname, item);
                                        return (
                                            <Link key={item.href} href={item.href} className={linkClass(active)}>
                                                {item.label}
                                            </Link>
                                        );
                                    })}

                                    {/* Store links */}
                                    <div className="mx-3 h-6 w-px bg-white/10" />

                                    {storeLinks.map((item) => {
                                        const active = isActive(pathname, item);
                                        const isCart = item.href === "/cart";

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={linkClass(active)}
                                                onClick={(e) => {
                                                    if (item.href === "/cart") {
                                                        e.preventDefault();
                                                        openCartDrawer();
                                                    }
                                                }}
                                            >
                                                <span className="inline-flex items-center gap-2 overflow-visible">
                                                    {item.label}
                                                    {isCart && cartQty > 0 ? (
                                                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-white/15 px-2 py-0.5 text-xs text-black border border-1 border-black">
                                                            {cartQty}
                                                        </span>
                                                    ) : null}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* RIGHT SIDE CTA */}
                            <div className="hidden lg:flex items-center gap-3">
                                {/* Keep your existing contact component */}
                                <Contactusform />
                            </div>

                            {/* <ThemeToggle /> */}
                        </div>

                        {/* MOBILE: menu icon */}
                        <div className="block lg:hidden">
                            <button
                                type="button"
                                onClick={() => setIsOpen(true)}
                                aria-label="Open menu"
                                className="rounded-md p-2 text-white/90 hover:text-white"
                            >
                                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                            </button>
                        </div>

                        {/* MOBILE: drawer */}
                        <Drawer isOpen={isOpen} setIsOpen={setIsOpen}>
                            {/* Update your Drawerdata to include Shop + Cart + real routes */}
                            <Drawerdata />
                        </Drawer>
                    </div>
                </div>
            </>
        </Disclosure>
    );
};

export default Navbar;
