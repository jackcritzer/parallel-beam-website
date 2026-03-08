export const DEBUG_QUERY = `
    query DebugMetafield($handle: String!) {
        product(handle: $handle) {
            id
            handle
            sections: metafield(namespace: "custom", key: "sections") {
                namespace
                key
                type
                value
        }
    }
}
`

export const PRODUCT_BY_HANDLE = /* GraphQL */ `
    query ProductByHandle($handle: String!) {
        product(handle: $handle) {
            id
            title
            displayName: metafield(namespace: "custom", key: "display_name") { value }
            displaySubtitle: metafield(namespace: "custom", key: "display_subtitle") { value }
            description
            handle
            images(first: 10) {
                nodes {
                    url
                    altText
                }
            }
            options {
                name
                values
            }
            variants(first: 50) {
                nodes {
                    id
                    title
                    availableForSale
                    price {
                        amount
                        currencyCode
                    }
                    quantityAvailable
                    selectedOptions { name value }
                }
            }
            pdpSections: metafield(namespace: "custom", key: "sections") {
                references(first: 20) {
                    nodes {
                        ... on Metaobject {
                            id
                            handle
                            type
                            fields {
                                key
                                type
                                value

                                # for fields like spec_rows that are references
                                references(first: 50) {
                                    nodes {
                                        ... on Metaobject {
                                            id
                                            handle
                                            type
                                            fields {
                                                key
                                                type
                                                value
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            shortDescription: metafield(namespace: "custom", key: "short_description") { value }
            leadTime: metafield(namespace: "custom", key: "lead_time") { value }
            quickCompatibility: metafield(namespace: "custom", key: "quick_compatibility") { value }
            returnWindow: metafield(namespace: "custom", key: "return_window") { value }
            shippingSummary: metafield(namespace: "custom", key: "shipping_summary") { value }
            supportNote: metafield(namespace: "custom", key: "support_note") { value }
            compatibility: metafield(namespace: "custom", key: "compatibility") { value }
            madeToOrder: metafield(namespace: "custom", key: "made_to_order") { value }
            includes: metafield(namespace: "custom", key: "includes") { value }
            seo { title description }
            userManual: metafield(namespace: "custom", key: "user_manual") {
                reference {
                    __typename
                    ... on GenericFile {
                        url
                        alt
                        mimeType
                    }
                }
            }
        }
    }
`;

export const CART_CREATE = /* GraphQL */ `
    mutation CartCreate {
        cartCreate {
            cart {
                id
                checkoutUrl
            }
            userErrors {
                field
                message
            }
        }
    }
`;

export const CART_LINES_ADD = /* GraphQL */ `
    mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
            cart {
                id
                checkoutUrl
                totalQuantity
                cost {
                    totalAmount {
                        amount
                        currencyCode
                    }
                }
                lines(first: 50) {
                    nodes {
                        id
                        quantity
                        merchandise {
                            ... on ProductVariant {
                                id
                                title
                                displayName: metafield(namespace: "custom", key: "display_name") { value }
                                displaySubtitle: metafield(namespace: "custom", key: "display_subtitle") { value }
                                availableForSale
                                quantityAvailable
                                product {
                                    title
                                    displayName: metafield(namespace: "custom", key: "display_name") { value }
                                    displaySubtitle: metafield(namespace: "custom", key: "display_subtitle") { value }
                                    handle
                                    madeToOrder: metafield(namespace: "custom", key: "made_to_order") {
                                        value
                                    }
                                }
                                image { url altText }
                                product { title handle }
                                price { amount currencyCode }
                            }
                        }
                    }
                }
            }
            userErrors {
                field
                message
            }
        }
    }
`;

export const CART_GET = /* GraphQL */ `
    query CartGet($cartId: ID!) {
        cart(id: $cartId) {
            id
            checkoutUrl
            totalQuantity
            cost {
                subtotalAmount { amount currencyCode }
                totalAmount { amount currencyCode }
            }
            lines(first: 50) {
                nodes {
                    id
                    quantity
                    merchandise {
                        ... on ProductVariant {
                            id
                            title
                            availableForSale
                            quantityAvailable
                            product {
                                title
                                displayName: metafield(namespace: "custom", key: "display_name") { value }
                                displaySubtitle: metafield(namespace: "custom", key: "display_subtitle") { value }
                                handle
                                madeToOrder: metafield(namespace: "custom", key: "made_to_order") {
                                    value
                                }
                            }
                            image { url altText }
                            product { title handle }
                            price { amount currencyCode }
                        }
                    }
                }
            }
        }
    }
`;

// Update quantity (or other line fields) for existing cart lines.
// IMPORTANT: uses cart line IDs (line.id), not variant IDs.
export const CART_LINES_UPDATE = /* GraphQL */ `
    mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) {
            cart {
                id
                checkoutUrl
                totalQuantity
                cost {
                    totalAmount {
                        amount
                        currencyCode
                    }
                }
                lines(first: 50) {
                    nodes {
                        id
                        quantity
                        merchandise {
                            ... on ProductVariant {
                                id
                                title
                                availableForSale
                                quantityAvailable
                                product {
                                    title
                                    displayName: metafield(namespace: "custom", key: "display_name") { value }
                                    displaySubtitle: metafield(namespace: "custom", key: "display_subtitle") { value }
                                    handle
                                    madeToOrder: metafield(namespace: "custom", key: "made_to_order") {
                                        value
                                    }
                                }
                                image { url altText }
                                product { title handle }
                                price { amount currencyCode }
                            }
                        }
                    }
                }
            }
            userErrors {
                field
                message
            }
        }
    }
`;

// Remove one or more cart lines from a cart.
// IMPORTANT: lineIds are cart line IDs (line.id).
export const CART_LINES_REMOVE = /* GraphQL */ `
    mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
            cart {
                id
                checkoutUrl
                totalQuantity
                cost {
                    totalAmount {
                        amount
                        currencyCode
                    }
                }
                lines(first: 50) {
                    nodes {
                        id
                        quantity
                        merchandise {
                            ... on ProductVariant {
                                id
                                title
                                availableForSale
                                quantityAvailable
                                product {
                                    title
                                    displayName: metafield(namespace: "custom", key: "display_name") { value }
                                    displaySubtitle: metafield(namespace: "custom", key: "display_subtitle") { value }
                                    handle
                                    madeToOrder: metafield(namespace: "custom", key: "made_to_order") {
                                        value
                                    }
                                }
                                image { url altText }
                                product { title handle }
                                price { amount currencyCode }
                            }
                        }
                    }
                }
            }
            userErrors {
                field
                message
            }
        }
    }
`;

export const PRODUCTS_LIST = /* GraphQL */ `
  query ProductsList($first: Int!) {
    products(first: $first) {
      nodes {
        id
        title
        handle
        featuredImage { url altText }
        priceRange { minVariantPrice { amount currencyCode } }
        cardSubtitle: metafield(namespace: "custom", key: "card_subtitle") { value }
        shortDescription: metafield(namespace: "custom", key: "short_description") { value }
        returnWindow: metafield(namespace: "custom", key: "return_window") { value }
        madeToOrder: metafield(namespace: "custom", key: "made_to_order") { value }

        variants(first: 25) {
          nodes {
            id
            availableForSale
            quantityAvailable
          }
        }
      }
    }
  }
`;


export const PRODUCT_FEATURED_BY_HANDLE = /* GraphQL */ `
    query FeaturedProductByHandle($handle: String!) {
        product(handle: $handle) {
            id
            title
            handle
            description
            featuredImage {
                url
                altText
            }
            priceRange {
                minVariantPrice {
                    amount
                    currencyCode
                }
            }
            cardSubtitle: metafield(namespace: "custom", key: "card_subtitle") { value }
            shortDescription: metafield(namespace: "custom", key: "short_description") { value }
            returnWindow: metafield(namespace: "custom", key: "return_window") { value }
            leadTime: metafield(namespace: "custom", key: "lead_time") { value }
            shippingSummary: metafield(namespace: "custom", key: "shipping_summary") { value }
            supportNote: metafield(namespace: "custom", key: "support_note") { value }
        }
    }
`;
