import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";

type ShopifyImage = {
    url: string;
    altText?: string | null;
};

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
}

function useDisableBodyScroll(enabled: boolean) {
    useEffect(() => {
        if (!enabled) return;

        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = prev;
        };
    }, [enabled]);
}

export default function Lightbox({
    open,
    onClose,
    slides,
    startIndex,
    title,
}: {
    open: boolean;
    onClose: () => void;
    slides: ShopifyImage[];
    startIndex: number;
    title?: string;
}) {
    const [mounted, setMounted] = useState(false);
    const [index, setIndex] = useState(startIndex);
    const [scale, setScale] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);

    const dragging = useRef(false);
    const last = useRef({ x: 0, y: 0 });
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const scaleRef = useRef(1);

    useEffect(() => setMounted(true), []);
    useDisableBodyScroll(open);

    useEffect(() => {
        scaleRef.current = scale;
    }, [scale]);

    useEffect(() => {
        if (!open) return;

        setIndex(startIndex);
        setScale(1);
        setPan({ x: 0, y: 0 });
        dragging.current = false;
        setIsDragging(false);
    }, [open, startIndex]);

    const resetZoom = useCallback(() => {
        dragging.current = false;
        setIsDragging(false);
        setScale(1);
        setPan({ x: 0, y: 0 });
    }, []);

    const prev = useCallback(() => {
        resetZoom();
        setIndex((i) => (i - 1 + slides.length) % slides.length);
    }, [resetZoom, slides.length]);

    const next = useCallback(() => {
        resetZoom();
        setIndex((i) => (i + 1) % slides.length);
    }, [resetZoom, slides.length]);

    const setScaleSafe = useCallback((nextScale: number) => {
        setScale((prevScale) => {
            const safeScale = clamp(Number(nextScale.toFixed(3)), 1, 3);

            if (safeScale <= 1) {
                setPan({ x: 0, y: 0 });
                return 1;
            }

            if (safeScale < prevScale) {
                setPan((p) => ({ x: p.x * 0.9, y: p.y * 0.9 }));
            }

            return safeScale;
        });
    }, []);

    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open, onClose, prev, next]);

    useEffect(() => {
        if (!open) return;

        const stopDragging = () => {
            dragging.current = false;
            setIsDragging(false);
        };

        window.addEventListener("pointerup", stopDragging);
        window.addEventListener("pointercancel", stopDragging);
        window.addEventListener("blur", stopDragging);

        return () => {
            window.removeEventListener("pointerup", stopDragging);
            window.removeEventListener("pointercancel", stopDragging);
            window.removeEventListener("blur", stopDragging);
        };
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const el = viewportRef.current;
        if (!el) return;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();

            const prevScale = scaleRef.current;
            const zoomIntensity = 0.0015;

            const nextScale = clamp(
                Number((prevScale * (1 - e.deltaY * zoomIntensity)).toFixed(3)),
                1,
                3
            );

            if (nextScale === prevScale) return;

            if (nextScale <= 1.01) {
                setScale(1);
                setPan({ x: 0, y: 0 });
                return;
            }

            const rect = el.getBoundingClientRect();
            const cx = e.clientX - rect.left;
            const cy = e.clientY - rect.top;

            const px = cx - rect.width / 2;
            const py = cy - rect.height / 2;

            const k = 1 - nextScale / prevScale;

            setPan((p) => {
                const nx = p.x + px * k;
                const ny = p.y + py * k;

                return nextScale < prevScale
                    ? { x: nx * 0.97, y: ny * 0.97 }
                    : { x: nx, y: ny };
            });

            setScale(nextScale);
        };

        el.addEventListener("wheel", handleWheel, { passive: false });

        return () => {
            el.removeEventListener("wheel", handleWheel);
        };
    }, [open]);

    const onPointerDown = useCallback(
        (e: React.PointerEvent) => {
            if (scale <= 1) return;

            dragging.current = true;
            setIsDragging(true);
            last.current = { x: e.clientX, y: e.clientY };

            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            e.preventDefault();
        },
        [scale]
    );

    const onPointerMove = useCallback((e: React.PointerEvent) => {
        if (!dragging.current) return;

        const dx = e.clientX - last.current.x;
        const dy = e.clientY - last.current.y;

        last.current = { x: e.clientX, y: e.clientY };

        setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
        e.preventDefault();
    }, []);

    const onPointerUp = useCallback((e: React.PointerEvent) => {
        dragging.current = false;
        setIsDragging(false);

        try {
            (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
            // no-op
        }
    }, []);

    const onPointerCancel = useCallback(() => {
        dragging.current = false;
        setIsDragging(false);
    }, []);

    if (!open || !mounted) return null;

    const img = slides[index];

    const transformStyle: React.CSSProperties = {
        transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
        transformOrigin: "center",
        transition: isDragging ? "none" : "transform 140ms ease-out",
        willChange: "transform",
    };

    const controlButtonClass =
        "flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white backdrop-blur transition hover:bg-white/15";

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[rgba(10,10,10,0.88)] p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Image lightbox"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="relative w-full max-w-6xl">
                <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111111] shadow-2xl">
                    <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-24 bg-gradient-to-b from-black/35 to-transparent" />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className={`absolute right-3 top-3 z-20 ${controlButtonClass}`}
                    >
                        ✕
                    </button>

                    <button
                        type="button"
                        onClick={prev}
                        aria-label="Previous image"
                        className={`absolute left-3 top-1/2 z-20 -translate-y-1/2 ${controlButtonClass}`}
                    >
                        ‹
                    </button>

                    <button
                        type="button"
                        onClick={next}
                        aria-label="Next image"
                        className={`absolute right-3 top-1/2 z-20 -translate-y-1/2 ${controlButtonClass}`}
                    >
                        ›
                    </button>

                    <div
                        ref={viewportRef}
                        className={[
                            "relative h-[68vh] sm:h-[72vh] lg:h-[78vh] w-full overflow-hidden",
                            "touch-none select-none",
                            scale > 1
                                ? isDragging
                                    ? "cursor-grabbing"
                                    : "cursor-grab"
                                : "cursor-zoom-in",
                        ].join(" ")}

                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerCancel}
                        onDoubleClick={() => {
                            if (scale > 1) {
                                resetZoom();
                            } else {
                                setScaleSafe(2);
                            }
                        }}
                    >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06),transparent_60%)]" />

                        <div className="absolute inset-0" style={transformStyle}>
                            <Image
                                src={img.url}
                                alt={img.altText ?? title ?? "Product image"}
                                fill
                                sizes="100vw"
                                className="object-contain"
                                priority
                                draggable={false}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/70">
                        <div className="min-w-0 truncate">
                            {index + 1} / {slides.length}
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setScaleSafe(scale - 0.2)}
                                aria-label="Zoom out"
                                className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-white transition hover:bg-white/15"
                            >
                                −
                            </button>

                            <button
                                type="button"
                                onClick={() => setScaleSafe(scale + 0.2)}
                                aria-label="Zoom in"
                                className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-white transition hover:bg-white/15"
                            >
                                +
                            </button>

                            <button
                                type="button"
                                onClick={resetZoom}
                                aria-label="Reset zoom"
                                className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-white transition hover:bg-white/15"
                            >
                                Reset
                            </button>
                        </div>

                        <div className="hidden sm:block text-white/55">
                            Scroll to zoom, drag to pan
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}