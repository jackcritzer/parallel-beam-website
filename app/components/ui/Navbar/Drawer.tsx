"use client";

import React, { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import Image from "next/image";

interface DrawerProps {
    children: ReactNode;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export default function Drawer({ children, isOpen, setIsOpen }: DrawerProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") setIsOpen(false);
        }
        if (isOpen) window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, setIsOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [isOpen]);

    if (!mounted || !isOpen) return null;

    const ui = (
        <div className="fixed inset-0 z-[99999]">
            {/* Backdrop */}
            <button
                aria-label="Close menu"
                className="absolute inset-0 bg-black/40"
                onClick={() => setIsOpen(false)}
            />

            {/* Sheet */}
            <aside className="absolute right-0 top-0 h-full w-[22rem] max-w-[88vw] bg-white shadow-2xl border-l border-black/10">
                <div className="flex h-full flex-col">
                    <header className="flex items-center gap-3 border-b border-black/10 px-4 py-4">
                        <Link
                            href="/"
                            aria-label="Parallel Beam Home"
                            className="flex items-center"
                            onClick={() => setIsOpen(false)}
                        >
                            <Image
                                src="/images/brand/LogoWithTextBlack.svg"
                                alt="Parallel Beam"
                                width={220}
                                height={72}
                                className="h-8 w-auto"
                            />
                        </Link>

                        <button
                            type="button"
                            aria-label="Close menu"
                            onClick={() => setIsOpen(false)}
                            className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-md text-black/70 hover:bg-black/5 hover:text-black"
                        >
                            <XMarkIcon className="h-6 w-6" />
                        </button>
                    </header>

                    <div className="flex-1 overflow-y-auto px-4 py-5">
                        {children}
                    </div>
                </div>
            </aside>
        </div>
    );

    return createPortal(ui, document.body);
}