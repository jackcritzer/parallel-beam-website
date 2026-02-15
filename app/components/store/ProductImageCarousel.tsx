"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";

type ShopifyImage = {
    url: string;
    altText?: string | null;
};

export default function ProductImageCarousel({
    images,
    productTitle,
    priorityFirstImage = true,
}: {
    images: ShopifyImage[];
    productTitle?: string;
    priorityFirstImage?: boolean;
}) {
    const slides = useMemo(() => images?.filter((i) => !!i?.url) ?? [], [images]);

    // Main carousel
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: true,
        align: "start",
        skipSnaps: false,
    });

    // Thumbnails carousel
    const [thumbsRef, thumbsApi] = useEmblaCarousel({
        containScroll: "keepSnaps",
        dragFree: true,
    });

    const [selectedIndex, setSelectedIndex] = useState(0);

    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        const idx = emblaApi.selectedScrollSnap();
        setSelectedIndex(idx);
        thumbsApi?.scrollTo(idx);
    }, [emblaApi, thumbsApi]);

    useEffect(() => {
        if (!emblaApi) return;
        onSelect();
        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);
        return () => {
            emblaApi.off("select", onSelect);
            emblaApi.off("reInit", onSelect);
        };
    }, [emblaApi, onSelect]);

    const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
    const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
    const scrollTo = useCallback((idx: number) => emblaApi?.scrollTo(idx), [emblaApi]);

    if (slides.length === 0) return null;

    return (
        <div className="w-full">
            {/* MAIN */}
            <div className="relative">
                <div className="overflow-hidden rounded-2xl border border-white/10" ref={emblaRef}>
                    <div className="flex">
                        {slides.map((img, idx) => (
                            <div
                                key={img.url}
                                className="relative min-w-0 flex-[0_0_100%]"
                                aria-hidden={idx !== selectedIndex}
                            >
                                {/* Square-ish gallery; change aspect if you want */}
                                <div className="relative aspect-square w-full">
                                    <Image
                                        src={img.url}
                                        alt={img.altText ?? productTitle ?? "Product image"}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 720px"
                                        className="object-contain"
                                        priority={priorityFirstImage && idx === 0}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Controls */}
                <button
                    type="button"
                    onClick={scrollPrev}
                    aria-label="Previous image"
                    className="absolute -left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-2 text-white backdrop-blur hover:bg-black/55"
                >
                    ‹
                </button>
                <button
                    type="button"
                    onClick={scrollNext}
                    aria-label="Next image"
                    className="absolute -right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-2 text-white backdrop-blur hover:bg-black/55"
                >
                    ›
                </button>

                {/* Dots */}
                <div className="mt-3 flex justify-center gap-2">
                    {slides.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => scrollTo(idx)}
                            aria-label={`Go to image ${idx + 1}`}
                            className={[
                                "h-2 w-2 rounded-full transition",
                                idx === selectedIndex ? "bg-white" : "bg-white/30 hover:bg-white/60",
                            ].join(" ")}
                        />
                    ))}
                </div>
            </div>

            {/* THUMBNAILS */}
            <div className="mt-4">
                <div className="overflow-hidden" ref={thumbsRef}>
                    <div className="flex gap-3">
                        {slides.map((img, idx) => (
                            <button
                                key={img.url}
                                type="button"
                                onClick={() => scrollTo(idx)}
                                aria-label={`Select image ${idx + 1}`}
                                className={[
                                    "relative flex-[0_0_auto] overflow-hidden rounded-xl border transition",
                                    idx === selectedIndex
                                        ? "border-white/70"
                                        : "border-white/10 hover:border-white/35",
                                ].join(" ")}
                            >
                                <div className="relative h-16 w-16 sm:h-20 sm:w-20">
                                    <Image
                                        src={img.url}
                                        alt={img.altText ?? productTitle ?? "Product thumbnail"}
                                        fill
                                        sizes="80px"
                                        className="object-cover"
                                    />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
