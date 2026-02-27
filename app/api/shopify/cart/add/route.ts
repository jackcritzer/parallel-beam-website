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

async function createCartAndSetCookie(cookieStore: Awaited<ReturnType<typeof cookies>>) {
    const created = await shopifyFetch<CartCreateResp>({ query: CART_CREATE });
    const errs = created.cartCreate.userErrors;
    if (errs.length) throw new Error(errs[0].message);

    const newCartId = created.cartCreate.cart?.id;
    if (!newCartId) throw new Error("Cart create failed");

    cookieStore.set(CART_COOKIE, newCartId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
    });
    console.log('CREATE')

    return newCartId;
}

async function addLine(cartId: string, variantId: string, quantity: number) {
    const added = await shopifyFetch<CartLinesAddResp>({
        query: CART_LINES_ADD,
        variables: { cartId, lines: [{ merchandiseId: variantId, quantity }] },
    });

    const errs = added.cartLinesAdd.userErrors;
    if (errs.length) {
        return { ok: false as const, message: errs[0].message };
    }
    return { ok: true as const, cart: added.cartLinesAdd.cart };
}

export async function POST(req: Request) {
    const { variantId, quantity } = await req.json();
    if (!variantId || quantity == null) {
        return NextResponse.json({ error: "Missing variantId or quantity" }, { status: 400 });
    }

    const cookieStore = await cookies();
    let cartId = cookieStore.get(CART_COOKIE)?.value?.trim();

    if (!cartId) cartId = await createCartAndSetCookie(cookieStore);

    console.log(cartId)

    // First try
    let result = await addLine(cartId, variantId, quantity);

    // If cart is stale/invalid, recreate + retry once
    if (!result.ok && /cart.*doesn'?t exist/i.test(result.message)) {
        cartId = await createCartAndSetCookie(cookieStore);
        result = await addLine(cartId, variantId, quantity);
    }

    if (!result.ok) {
        return NextResponse.json({ error: result.message }, { status: 400 });
    }

    return NextResponse.json({ cart: result.cart });
}
