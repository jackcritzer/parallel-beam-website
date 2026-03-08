"use client";

import { useId, useState } from "react";

export default function CollapsibleSection({
    title,
    defaultOpen = false,
    children,
}: {
    title: string;
    defaultOpen?: boolean;
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(defaultOpen);
    const panelId = useId();

    return (
        <section className="mt-4 overflow-hidden rounded-2xl border border-black/10 bg-white/70 backdrop-blur transition-colors">
            <button
                type="button"
                className={[
                    "flex w-full items-center justify-between px-5 py-4 text-left",
                    "transition-colors hover:bg-black/[0.02]",
                    open ? "bg-black/[0.02]" : "bg-transparent",
                ].join(" ")}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((v) => !v)}
            >
                <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold tracking-tight text-black">
                        {title}
                    </span>
                </div>

                <span
                    className={[
                        "flex h-[1.75rem] min-w-[1.75rem] items-center justify-center rounded-full border border-black/10",
                        "bg-white text-black/50 transition-all duration-200",
                        open ? "rotate-180 text-black/70" : "rotate-0",
                    ].join(" ")}
                    aria-hidden="true"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="none"
                        className="h-3.5 w-3.5"
                    >
                        <path
                            d="M5 7.5L10 12.5L15 7.5"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </span>
            </button>

            <div
                id={panelId}
                className={[
                    "grid transition-[grid-template-rows,opacity] duration-250 ease-out",
                    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-100",
                ].join(" ")}
            >
                <div className="overflow-hidden">
                    <div
                        className={[
                            "border-t border-black/5 pb-5 pt-4 px-4 py-3 lg:px-5 lg:py-4",
                            open ? "block" : "hidden",
                        ].join(" ")}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </section>
    );
}