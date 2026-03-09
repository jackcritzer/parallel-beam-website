"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType } from "embla-carousel"
import Image from "next/image";
import { createPortal } from "react-dom";
import Lightbox from "./Lightbox";

type ShopifyImage = {
    url: string;
    altText?: string | null;
};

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

    useEffect(() => {
        if (!thumbsApi) return;

        const handleReInit = () => thumbsApi.scrollTo(selectedIndex);

        thumbsApi.on("reInit", handleReInit);

        return () => {
            thumbsApi.off("reInit", handleReInit);
        };
    }, [thumbsApi, selectedIndex]);

    if (slides.length === 0) return null;

    return (
        <>
            <div className="w-full min-w-0 max-w-full">
                <div className="relative w-full min-w-0 max-w-full overflow-hidden">
                    <div
                        className="overflow-hidden w-full max-w-full rounded-2xl border border-black/10 bg-white"
                        ref={emblaRef}
                    >
                        <div className="flex w-full">
                            {slides.map((img, idx) => (
                                <div key={img.url} className="relative flex-[0_0_100%] min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedIndex(idx);
                                            setLightboxOpen(true);
                                        }}
                                        className="group relative block w-full cursor-zoom-in"
                                        aria-label="Open zoom view"
                                    >
                                        <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/45 px-2 py-1 text-[10px] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                                            Click to zoom
                                        </div>

                                        <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-white to-[#f3f3f3] sm:aspect-square">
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

                    <button
                        type="button"
                        onClick={scrollPrev}
                        aria-label="Previous image"
                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-2 text-white backdrop-blur transition hover:bg-black/55"
                    >
                        ‹
                    </button>

                    <button
                        type="button"
                        onClick={scrollNext}
                        aria-label="Next image"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-2 text-white backdrop-blur transition hover:bg-black/55"
                    >
                        ›
                    </button>
                </div>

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
                                        <div className="relative h-16 w-16 bg-[#f6f6f6] sm:h-20 sm:w-20">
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