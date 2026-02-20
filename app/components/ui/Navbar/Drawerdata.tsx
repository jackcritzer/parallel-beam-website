"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { name: string; href: string };

function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(" ");
}

export default function Drawerdata() {
    const pathname = usePathname();

    // If not on home page, anchors must be prefixed with "/"
    const homePrefix = pathname === "/" ? "" : "/";

    const navigation: NavItem[] = useMemo(
        () => [
            // Marketing routes (prefer real routes if you have them)
            { name: "About Us", href: "/about" },
            { name: "Services", href: "/services" },
            { name: "FAQ", href: "/faq" },

            // Store routes
            { name: "Shop", href: "/shop" },
            { name: "Cart", href: "/cart" },

            // Support routes
            { name: "Shipping", href: "/shipping" },
            { name: "Returns", href: "/returns" },
            { name: "Support", href: "/support" },
        ],
        []
    );

    return (
        <div className="rounded-md max-w-sm w-full mx-auto">
            <div className="flex-1 space-y-4 py-1">
                <div className="sm:block">
                    <div className="space-y-1 px-5 pt-2 pb-3">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={classNames(
                                    "text-white/90 hover:bg-white/10 hover:text-white",
                                    "block py-2 rounded-md text-base font-medium transition"
                                )}
                            >
                                {item.name}
                            </Link>
                        ))}

                        <div className="mt-4" />

                        <Link
                            href={`${homePrefix}#contact-section`}
                            className="block text-center bg-white/10 hover:bg-white/15 text-white border border-white/15 font-medium py-2 px-4 rounded transition"
                        >
                            Contact Us
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}