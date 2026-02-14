export const PRODUCT_BY_HANDLE = /* GraphQL */ `
    query ProductByHandle($handle: String!) {
        product(handle: $handle) {
        id
        title
        description
        handle
        images(first: 10) {
            nodes {
            url
            altText
            }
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
                product { title handle }
                price { amount currencyCode }
                }
            }
            }
        }
        }
    }
`;