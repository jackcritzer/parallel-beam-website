// app/api/shopify/cart/get/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { shopifyFetch } from "@/app/lib/shopify/client";
import { CART_GET } from "@/app/lib/shopify/queries";

type CartGetResp = { cart: any };

const CART_COOKIE = "pb_cart_id";

export async function GET() {
    const cookieStore = await cookies();
    const cartId = cookieStore.get(CART_COOKIE)?.value;

    if (!cartId) {
        return NextResponse.json({ cart: null, hasCartCookie: false });
    }

    const data = await shopifyFetch<CartGetResp>({
        query: CART_GET,
        variables: { cartId },
        cache: "no-store",
    });

    // If Shopify returns null cart (expired), treat it as no cart
    if (!data.cart) {
        return NextResponse.json({ cart: null, hasCartCookie: false });
    }

    return NextResponse.json({ cart: data.cart, hasCartCookie: true });
}