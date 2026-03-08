"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType } from "embla-carousel";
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

function Lightbox({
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

    const dragging = useRef(false);
    const last = useRef({ x: 0, y: 0 });
    const pointers = useRef(new Map<number, { x: number; y: number }>());
    const pinchStartDistance = useRef(0);
    const pinchStartScale = useRef(1);

    useEffect(() => setMounted(true), []);
    useDisableBodyScroll(open);

    useEffect(() => {
        if (!open) return;
        setIndex(startIndex);
        setScale(1);
        setPan({ x: 0, y: 0 });
        dragging.current = false;
    }, [open, startIndex]);

    const prev = useCallback(() => {
        setScale(1);
        setPan({ x: 0, y: 0 });
        dragging.current = false;
        setIndex((i) => (i - 1 + slides.length) % slides.length);
    }, [slides.length]);

    const next = useCallback(() => {
        setScale(1);
        setPan({ x: 0, y: 0 });
        dragging.current = false;
        setIndex((i) => (i + 1) % slides.length);
    }, [slides.length]);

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

    // If the pointerup happens outside the element, don’t get “stuck” dragging.
    useEffect(() => {
        if (!open) return;

        const stop = () => {
            dragging.current = false;
        };

        window.addEventListener("pointerup", stop);
        window.addEventListener("pointercancel", stop);
        window.addEventListener("blur", stop);

        return () => {
            window.removeEventListener("pointerup", stop);
            window.removeEventListener("pointercancel", stop);
            window.removeEventListener("blur", stop);
        };
    }, [open]);

    const viewportRef = useRef<HTMLDivElement | null>(null);
    const scaleRef = useRef(1);

    useEffect(() => {
        scaleRef.current = scale;
    }, [scale]);

    const setScaleSafe = useCallback((nextScale: number) => {
        setScale((prevScale) => {
            const s = clamp(Number(nextScale.toFixed(2)), 1, 3);

            // When zooming all the way out, re-center.
            if (s <= 1) {
                setPan({ x: 0, y: 0 });
            } else if (s < prevScale) {
                // When zooming out (but not all the way), gently pull pan toward center.
                setPan((p) => ({ x: p.x * 0.8, y: p.y * 0.8 }));
            }

            return s;
        });
    }, []);

    const zoomAtPoint = useCallback((clientX: number, clientY: number, nextScale: number, prevScale = scaleRef.current) => {
        const el = viewportRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const px = clientX - rect.left - rect.width / 2;
        const py = clientY - rect.top - rect.height / 2;
        const k = 1 - nextScale / prevScale;

        setPan((p) => {
            if (nextScale <= 1) return { x: 0, y: 0 };
            return { x: p.x + px * k, y: p.y + py * k };
        });
        setScale(nextScale);
    }, []);

    const onWheel = useCallback((e: React.WheelEvent) => {
        e.preventDefault();

        const prevScale = scaleRef.current;

        const delta = -e.deltaY;
        const step = delta > 0 ? 0.10 : -0.10; // tweak: smaller = smoother
        const nextScale = clamp(Number((prevScale + step).toFixed(2)), 1, 3);

        zoomAtPoint(e.clientX, e.clientY, nextScale, prevScale);
    }, [zoomAtPoint]);

    const startPinch = useCallback(() => {
        const points = Array.from(pointers.current.values());
        if (points.length < 2) return;

        const [a, b] = points;
        pinchStartDistance.current = Math.hypot(b.x - a.x, b.y - a.y);
        pinchStartScale.current = scaleRef.current;
        dragging.current = false;
    }, []);

    const onPointerDown = useCallback(
        (e: React.PointerEvent) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

            if (e.pointerType === "touch") {
                pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                if (pointers.current.size === 2) {
                    startPinch();
                }
                e.preventDefault();
                return;
            }

            if (scale <= 1) return;

            dragging.current = true;
            last.current = { x: e.clientX, y: e.clientY };

            e.preventDefault();
        },
        [scale, startPinch]
    );

    const onPointerMove = useCallback((e: React.PointerEvent) => {
        if (pointers.current.has(e.pointerId)) {
            pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (pointers.current.size >= 2) {
                const points = Array.from(pointers.current.values());
                const [a, b] = points;
                const distance = Math.hypot(b.x - a.x, b.y - a.y);
                if (!pinchStartDistance.current) return;

                const nextScale = clamp(Number((pinchStartScale.current * (distance / pinchStartDistance.current)).toFixed(2)), 1, 3);
                const midX = (a.x + b.x) / 2;
                const midY = (a.y + b.y) / 2;
                const prevScale = scaleRef.current;

                zoomAtPoint(midX, midY, nextScale, prevScale);
                e.preventDefault();
                return;
            }
        }

        if (!dragging.current) return;

        const dx = e.clientX - last.current.x;
        const dy = e.clientY - last.current.y;

        last.current = { x: e.clientX, y: e.clientY };

        setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
        e.preventDefault();
    }, [zoomAtPoint]);

    const onPointerUp = useCallback((e: React.PointerEvent) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size < 2) {
            pinchStartDistance.current = 0;
        }
        dragging.current = false;
        try {
            (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        } catch { }
    }, []);

    const onPointerCancel = useCallback(() => {
        pointers.current.clear();
        pinchStartDistance.current = 0;
        dragging.current = false;
    }, []);

    if (!open || !mounted) return null;

    const img = slides[index];

    // This transition makes zoom feel smoother but doesn’t fight dragging.
    const isDragging = dragging.current;
    const transformStyle: React.CSSProperties = {
        transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
        transformOrigin: "center",
        transition: isDragging ? "none" : "transform 120ms ease-out",
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.1),rgba(0,0,0,0.95)_48%)] p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Image lightbox"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="relative w-full max-w-6xl">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-3 top-3 z-20 rounded-full border border-white/25 bg-black/45 px-3 py-2 text-white shadow-lg backdrop-blur transition hover:bg-black/65"
                >
                    ✕
                </button>

                <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/45 px-3 py-2 text-white shadow-lg backdrop-blur transition hover:bg-black/60"
                >
                    ‹
                </button>
                <button
                    type="button"
                    onClick={next}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/45 px-3 py-2 text-white shadow-lg backdrop-blur transition hover:bg-black/60"
                >
                    ›
                </button>

                <div className="overflow-hidden rounded-3xl border border-white/20 bg-[#0f1118] shadow-[0_25px_100px_rgba(0,0,0,0.75)]">
                    {/* IMPORTANT: this region clips the zoomed image so it won’t overlap the footer */}
                    <div
                        className={[
                            "relative h-[70vh] w-full overflow-hidden bg-gradient-to-b from-[#111827] to-black",
                            "touch-none select-none",
                            scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
                        ].join(" ")}
                        onWheel={onWheel}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerCancel}
                        onDoubleClick={() => {
                            // Double click toggles zoom
                            if (scale > 1) {
                                setScaleSafe(1);
                            } else {
                                setScaleSafe(2);
                            }
                        }}
                    >
                        {/* Transform wrapper */}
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

                    <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-xs text-white/70">
                        <div className="truncate">
                            {index + 1} / {slides.length}
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="rounded-full border border-white/20 bg-white/5 px-2 py-1 text-[11px] text-white/80">
                                {Math.round(scale * 100)}%
                            </div>
                            <button
                                type="button"
                                onClick={() => setScaleSafe(scale - 0.2)}
                                className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white transition hover:bg-white/20"
                            >
                                −
                            </button>
                            <button
                                type="button"
                                onClick={() => setScaleSafe(scale + 0.2)}
                                className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white transition hover:bg-white/20"
                            >
                                +
                            </button>
                            <button
                                type="button"
                                onClick={() => setScaleSafe(1)}
                                className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white transition hover:bg-white/20"
                            >
                                Reset
                            </button>
                        </div>

                        <div className="hidden sm:block text-white/50">
                            Pinch/scroll to zoom • drag to pan • double-click to toggle
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default function ProductMediaCarousel({
    images,
    productTitle,
    priorityFirstImage = true,
}: {
    images: ShopifyImage[];
    productTitle?: string;
    priorityFirstImage?: boolean;
}) {
    const slides = useMemo(() => images?.filter((i) => !!i?.url) ?? [], [images]);

    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: true,
        align: "start",
        skipSnaps: false,
    });

    // Make thumbs an Embla carousel too (prevents width/scroll weirdness)
    const [thumbsRef, thumbsApi] = useEmblaCarousel({
        containScroll: "trimSnaps",
        dragFree: true,
        align: "start",
    });

    const [selectedIndex, setSelectedIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    const scrollTo = useCallback((idx: number) => emblaApi?.scrollTo(idx), [emblaApi]);
    const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
    const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

    const syncThumbs = useCallback(
        (api: EmblaCarouselType) => {
            const idx = api.selectedScrollSnap();
            setSelectedIndex(idx);

            // Keep active thumb visible and roughly centered when possible
            if (thumbsApi) {
                thumbsApi.scrollTo(idx);
            }
        },
        [thumbsApi]
    );

    useEffect(() => {
        if (!emblaApi) return;

        const handleSelect = () => syncThumbs(emblaApi);

        handleSelect();
        emblaApi.on("select", handleSelect);
        emblaApi.on("reInit", handleSelect);

        return () => {
            emblaApi.off("select", handleSelect);
            emblaApi.off("reInit", handleSelect);
        };
    }, [emblaApi, syncThumbs]);

    // If thumbs re-init (responsive), keep it aligned with selected
    useEffect(() => {
        if (!thumbsApi) return;
        thumbsApi.on("reInit", () => thumbsApi.scrollTo(selectedIndex));
    }, [thumbsApi, selectedIndex]);

    if (slides.length === 0) return null;

    return (
        <>
            <div className="w-full min-w-0 max-w-full">
                {/* MAIN CAROUSEL */}
                <div className="relative w-full min-w-0 max-w-full overflow-hidden">
                    <div
                        className="overflow-hidden w-full max-w-full rounded-2xl border border-black/10 bg-white"
                        ref={emblaRef}
                    >
                        <div className="flex w-full">
                            {slides.map((img, idx) => (
                                <div key={img.url} className="relative flex-[0_0_100%] min-w-0">
                                    {/* Click to open lightbox */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedIndex(idx);
                                            setLightboxOpen(true);
                                        }}
                                        className="relative block w-full cursor-zoom-in group"
                                        aria-label="Open zoom view"
                                    >
                                        <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/45 px-2 py-1 text-[10px] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                                            Click to zoom
                                        </div>
                                        <div className="relative w-full aspect-[4/3] sm:aspect-square bg-gradient-to-b from-white to-[#f3f3f3]">
                                            <Image
                                                src={img.url}
                                                alt={img.altText ?? productTitle ?? "Product image"}
                                                fill
                                                sizes="(max-width: 768px) 100vw, 720px"
                                                className="object-contain"
                                                priority={priorityFirstImage && idx === 0}
                                            />
                                        </div>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* NAV */}
                    <button
                        type="button"
                        onClick={scrollPrev}
                        aria-label="Previous image"
                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-2 text-white backdrop-blur hover:bg-black/55"
                    >
                        ‹
                    </button>

                    <button
                        type="button"
                        onClick={scrollNext}
                        aria-label="Next image"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-2 text-white backdrop-blur hover:bg-black/55"
                    >
                        ›
                    </button>
                </div>

                {/* DOTS (optional) */}
                <div className="mt-3 flex justify-center gap-2">
                    {slides.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => scrollTo(idx)}
                            aria-label={`Go to image ${idx + 1}`}
                            className={[
                                "h-2 w-2 rounded-full transition",
                                idx === selectedIndex ? "bg-black" : "bg-black/20 hover:bg-black/40",
                            ].join(" ")}
                        />
                    ))}
                </div>

                {/* THUMBS */}
                <div className="mt-4 w-full min-w-0 max-w-full">
                    <div
                        className="overflow-hidden w-full max-w-full"
                        ref={thumbsRef}
                        aria-label="Product thumbnails"
                    >
                        <div className="flex gap-3">
                            {slides.map((img, idx) => {
                                const active = idx === selectedIndex;
                                return (
                                    <button
                                        key={img.url}
                                        type="button"
                                        onClick={() => scrollTo(idx)}
                                        aria-label={`Select image ${idx + 1}`}
                                        className={[
                                            "relative flex-[0_0_auto] overflow-hidden rounded-2xl border transition",
                                            "focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30",
                                            active
                                                ? "border-black/50 ring-2 ring-black/10"
                                                : "border-black/10 hover:border-black/25",
                                        ].join(" ")}
                                    >
                                        <div className="relative h-16 w-16 sm:h-20 sm:w-20 bg-[#f6f6f6]">
                                            <Image
                                                src={img.url}
                                                alt={img.altText ?? productTitle ?? "Product thumbnail"}
                                                fill
                                                sizes="80px"
                                                className={[
                                                    "object-cover transition",
                                                    active ? "opacity-100" : "opacity-80 hover:opacity-100",
                                                ].join(" ")}
                                            />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <Lightbox
                open={lightboxOpen}
                onClose={() => setLightboxOpen(false)}
                slides={slides}
                startIndex={selectedIndex}
                title={productTitle}
            />
        </>
    );
}
