export type ShopifyImage = {
    url: string;
    altText: string | null;
};

export type ShopifyMoney = {
    amount: string;
    currencyCode: string;
};

export type ShopifyProductVariant = {
    id: string;
    title: string;
    availableForSale: boolean;
    price: ShopifyMoney;
};

// Generic Metaobject structures (what Storefront returns)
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
