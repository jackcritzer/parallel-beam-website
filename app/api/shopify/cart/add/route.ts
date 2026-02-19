// app/api/shopify/cart/add/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { shopifyFetch } from "@/app/lib/shopify/client";
import { CART_CREATE, CART_LINES_ADD } from "@/app/lib/shopify/queries";
import { normalizeCartId } from "@/app/lib/shopify/cartId";

type CartCreateResp = {
    cartCreate: {
        cart: { id: string; checkoutUrl: string } | null;
        userErrors: Array<{ message: string }>;
    };
};

type CartLinesAddResp = {
    cartLinesAdd: {
        cart: any;
        userErrors: Array<{ message: string }>;
    };
};

const CART_COOKIE = "pb_cart_id";

export async function POST(req: Request) {
    const { variantId, quantity } = await req.json();

    if (!variantId || !quantity) {
        return NextResponse.json({ error: "Missing variantId or quantity" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const raw = cookieStore.get(CART_COOKIE)?.value;
    let cartId = raw ? normalizeCartId(raw) : undefined;

    // Create cart if missing
    if (!cartId) {
        const created = await shopifyFetch<CartCreateResp>({ query: CART_CREATE });
        const errors = created.cartCreate.userErrors;
        if (errors.length) {
            return NextResponse.json({ error: errors[0].message }, { status: 400 });
        }
        cartId = created.cartCreate.cart?.id;
        if (!cartId) {
            return NextResponse.json({ error: "Cart create failed" }, { status: 500 });
        }
        cookieStore.set(CART_COOKIE, cartId, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 24 * 30,
        });
    }

    const added = await shopifyFetch<CartLinesAddResp>({
        query: CART_LINES_ADD,
        variables: {
            cartId,
            lines: [{ merchandiseId: variantId, quantity }],
        },
    });

    const addErrors = added.cartLinesAdd.userErrors;
    if (addErrors.length) {
        return NextResponse.json({ error: addErrors[0].message }, { status: 400 });
    }

    return NextResponse.json({ cart: added.cartLinesAdd.cart });
}
