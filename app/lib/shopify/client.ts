type ShopifyResponse<T> = {
    data?: T,
    errors?: Array<{ message: string }>;
}

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const version = process.env.SHOPIFY_STOREFRONT_API_VERSION || "2026-01";

if (!domain || !token) {
    throw new Error("Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_ACCESS_TOKEN in .env.local");
}

const SHOPIFY_DOMAIN = domain;
const SHOPIFY_TOKEN = token;

const endpoint = `https://${domain}/api/${version}/graphql.json`;

export async function shopifyFetch<T>({
    query,
    variables,
    cache = "no-store"
}: {
    query: string;
    variables?: Record<string, any>;
    cache?: RequestCache;
}): Promise<T> {
    const res = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Shopify-Storefront-Access-Token": SHOPIFY_TOKEN,
        },
        body: JSON.stringify({ query, variables }),
        cache,
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Shopify fetch failed: ${res.status} ${res.statusText}\n${text}`)
    }

    const json = (await res.json() as ShopifyResponse<T>);

    if (json.errors?.length) {
        throw new Error(`Shopify GraphQL errors: ${json.errors.map(e => e.message).join("; ")}`);
    }

    if (!json.data) {
        throw new Error("Shopify response missing data");
    }

    return json.data;
}