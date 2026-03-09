"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { openCartDrawer } from "@/lib/ui/cartDrawer";

type NavItem = {
    label: string;
    href: string;
    match?: "exact" | "startsWith";
};

function isActive(pathname: string, item: NavItem) {
    if (item.match === "startsWith") return pathname.startsWith(item.href);
    return pathname === item.href;
}

function itemClass(active: boolean) {
    return [
        "flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium transition",
        active ? "bg-black/[0.04] text-black" : "text-black/75 hover:bg-black/[0.04] hover:text-black",
    ].join(" ");
}

export default function Drawerdata({
    cartQty,
    onClose,
}: {
    cartQty: number;
    onClose: () => void;
}) {
    const pathname = usePathname();

    const primaryLinks: NavItem[] = useMemo(
        () => [
            { label: "Shop", href: "/shop", match: "startsWith" },
            { label: "Support", href: "/support", match: "exact" },
            { label: "About", href: "/about", match: "exact" },
            { label: "FAQ", href: "/faq", match: "exact" },
        ],
        []
    );

    const supportLinks: NavItem[] = useMemo(
        () => [
            { label: "Shipping", href: "/shipping", match: "exact" },
            { label: "Returns", href: "/returns", match: "exact" },
        ],
        []
    );

    return (
        <div className="flex h-full flex-col">
            <div className="space-y-6">
                <div>
                    <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-black/40">
                        Navigation
                    </div>
                    <div className="space-y-1">
                        {primaryLinks.map((item) => {
                            const active = isActive(pathname, item);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onClose}
                                    className={itemClass(active)}
                                >
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-black/40">
                        Policies
                    </div>
                    <div className="space-y-1">
                        {supportLinks.map((item) => {
                            const active = isActive(pathname, item);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onClose}
                                    className={itemClass(active)}
                                >
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                <div className=" p-3">
                    {/* <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-black/40">
                        Quick actions
                    </div> */}

                    <div className="flex flex-col gap-8">
                        <Link
                            href="/cart"
                            onClick={onClose}
                            className="inline-flex w-full items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium text-black hover:bg-black/[0.03] transition"
                        >
                            <span>Cart</span>
                            {cartQty > 0 ? (
                                <span className="inline-flex min-w-6 items-center justify-center rounded-full border border-black/15 bg-black/5 px-2 py-0.5 text-xs text-black">
                                    {cartQty}
                                </span>
                            ) : null}
                        </Link>

                        <Link
                            href="/contact"
                            onClick={onClose}
                            className="inline-flex w-full items-center justify-center rounded-full border border-black/10 bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-black/90 transition"
                        >
                            Contact
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-auto pt-4">
                <div className="rounded-2xl bg-white p-3 text-xs text-black/60 text-center">
                    Built in-house. Supported in-house.
                </div>
            </div>
        </div>
    );
}