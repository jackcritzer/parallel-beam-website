import type { MetadataRoute } from "next";
import { shopifyFetch } from "./lib/shopify/client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.parallelbeam.com";

    const staticRoutes = [
        "",
        "/shop",
        "/contact",
        "/support",
        "/shipping",
        "/returns",
    ];

    const staticEntries = staticRoutes.map((path) => ({
        url: `${siteUrl}${path}`,
        lastModified: new Date(),
    }));

    // Fetch product handles from Shopify
    const products = await shopifyFetch<{ products: { nodes: { handle: string }[] } }>({
        query: `
      {
        products(first: 100) {
          nodes {
            handle
          }
        }
      }
    `,
    });

    const productEntries =
        products.products.nodes.map((product) => ({
            url: `${siteUrl}/products/${product.handle}`,
            lastModified: new Date(),
        })) ?? [];

    return [...staticEntries, ...productEntries];
}