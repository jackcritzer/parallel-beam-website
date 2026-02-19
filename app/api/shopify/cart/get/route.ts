// app/api/shopify/cart/get/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { shopifyFetch } from "@/app/lib/shopify/client";
import { CART_GET } from "@/app/lib/shopify/queries";
import { normalizeCartId } from "@/app/lib/shopify/cartId";

type CartGetResp = { cart: any };

const CART_COOKIE = "pb_cart_id";

export async function GET() {
    const cookieStore = await cookies();
    const raw = cookieStore.get(CART_COOKIE)?.value;
    const cartId = raw ? normalizeCartId(raw) : undefined;

    if (!cartId) {
        return NextResponse.json({ cart: null });
    }

    const data = await shopifyFetch<CartGetResp>({
        query: CART_GET,
        variables: { cartId },
        cache: "no-store",
    });

    return NextResponse.json({ cart: data.cart });
}
