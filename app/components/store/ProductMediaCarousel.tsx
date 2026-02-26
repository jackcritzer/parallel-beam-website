"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";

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
        <div className="w-full max-w-full min-w-0 overflow-hidden">
            <div className="relative w-full max-w-full overflow-hidden">
                <div
                    className="overflow-hidden w-full max-w-full rounded-2xl border border-black/10 bg-white"
                    ref={emblaRef}
                >
                    <div className="flex w-full max-w-full">
                        {slides.map((img, idx) => (
                            <div
                                key={img.url}
                                className="relative min-w-0 max-w-full flex-[0_0_100%]"
                            >
                                <div className="relative w-full max-w-full aspect-[4/3] sm:aspect-square">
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

            {/* Dots (optional, but keep them small and tight) */}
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


            {/* THUMBNAILS */}
            <div className="mt-4 w-full max-w-full overflow-x-scroll">
                <div className="flex w-max gap-3 pb-1">
                    {slides.map((img, idx) => (
                        <button
                            key={img.url}
                            type="button"
                            onClick={() => scrollTo(idx)}
                            className={[
                                "relative overflow-hidden rounded-xl border transition flex-[0_0_auto]",
                                idx === selectedIndex ? "border-black/50" : "border-black/10",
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
    );
}