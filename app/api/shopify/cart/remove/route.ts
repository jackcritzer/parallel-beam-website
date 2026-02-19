import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { shopifyFetch } from "@/app/lib/shopify/client";
import { CART_LINES_REMOVE } from "@/app/lib/shopify/queries";
import { normalizeCartId } from "@/app/lib/shopify/cartId";

const CART_COOKIE = "pb_cart_id";

type CartLinesRemoveResp = {
    cartLinesRemove: {
        cart: any;
        userErrors: Array<{ field?: string[]; message: string }>;
    };
};

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);
    const lineId = body?.lineId as string | undefined;

    if (!lineId) {
        return NextResponse.json({ error: "Missing lineId" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const raw = cookieStore.get(CART_COOKIE)?.value;
    const cartId = raw ? normalizeCartId(raw) : undefined;

    if (!cartId) {
        return NextResponse.json({ error: "Missing cartId" }, { status: 400 });
    }

    const data = await shopifyFetch<CartLinesRemoveResp>({
        query: CART_LINES_REMOVE,
        variables: {
            cartId,
            lineIds: [lineId],
        },
        cache: "no-store",
    });

    const errors = data.cartLinesRemove.userErrors;
    if (errors?.length) {
        return NextResponse.json({ error: errors[0].message }, { status: 400 });
    }

    return NextResponse.json({ cart: data.cartLinesRemove.cart });
}
