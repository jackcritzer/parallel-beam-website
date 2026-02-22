import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://parallelbeam.com";

    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                // cart/checkout-related pages generally shouldn’t be indexed
                disallow: ["/cart", "/api/", "/_next/"],
            },
        ],
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}