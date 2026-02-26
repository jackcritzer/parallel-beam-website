export type ShopifyImage = {
    url: string;
    altText: string | null;
};

export type ShopifyMoney = {
    amount: string;
    currencyCode: string;
};

export type ShopifySelectedOption = {
    name: string;
    value: string;
};

export type ShopifyProductVariant = {
    id: string;
    title: string;
    availableForSale: boolean;
    price: ShopifyMoney;
    quantityAvailable: number;
    selectedOptions?: ShopifySelectedOption[];
};

export type ShopifyMetaobjectField = {
    key: string;
    type: string;
    value: string | null;
    references: null | { nodes: ShopifyMetaobject[] };
};

export type ShopifyMetaobject = {
    id: string;
    handle: string;
    type: string;
    fields: ShopifyMetaobjectField[];
};

export type ShopifyMetafieldWithReferences = null | {
    references: null | { nodes: ShopifyMetaobject[] };
};

export type ShopifyMetafieldValue = null | { value: string | null };

export type ShopifyProductCard = {
    id: string;
    title: string;
    handle: string;
    description: string;
    featuredImage: null | { url: string; altText: string | null };
    priceRange: {
        minVariantPrice: { amount: string; currencyCode: string };
    };
    cardSubtitle?: ShopifyMetafieldValue;
    shortDescription?: ShopifyMetafieldValue;
    madeToOrder?: ShopifyMetafieldValue;
    variants?: {
        nodes: Array<{
            availableForSale: boolean;
            quantityAvailable?: number | null;
        }>;
    }
};
