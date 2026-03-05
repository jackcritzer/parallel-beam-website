"use client";

import React, { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

interface DrawerProps {
    children: ReactNode;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export default function Drawer({ children, isOpen, setIsOpen }: DrawerProps) {
    const [mounted, setMounted] = useState(false);

    // Ensure we only portal on client
    useEffect(() => setMounted(true), []);

    // Close on Escape
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") setIsOpen(false);
        }
        if (isOpen) window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, setIsOpen]);

    // Prevent background scroll when open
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
            <aside className="absolute left-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl">
                <div className="flex h-full flex-col">
                    <header className="flex items-center gap-3 border-b border-black/10 px-4 py-3">
                        <Link
                            href="/"
                            className="text-lg font-semibold text-black"
                            onClick={() => setIsOpen(false)}
                        >
                            Parallel Beam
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

                    <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
                </div>
            </aside>
        </div>
    );

    return createPortal(ui, document.body);
}