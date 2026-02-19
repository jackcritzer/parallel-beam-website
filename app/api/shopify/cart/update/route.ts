import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { shopifyFetch } from "@/app/lib/shopify/client";
import { CART_LINES_UPDATE } from "@/app/lib/shopify/queries";
import { normalizeCartId } from "@/app/lib/shopify/cartId";

const CART_COOKIE = "pb_cart_id";

type CartLinesUpdateResp = {
    cartLinesUpdate: {
        cart: any;
        userErrors: Array<{ field?: string[]; message: string }>;
    };
};

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);

    const lineId = body?.lineId as string | undefined;
    const quantity = body?.quantity as number | undefined;

    if (!lineId || typeof quantity !== "number") {
        return NextResponse.json({ error: "Missing lineId or quantity" }, { status: 400 });
    }

    // Shopify quantity must be >= 0 (0 usually means remove is better, but update can handle it)
    if (quantity < 0 || !Number.isFinite(quantity)) {
        return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const raw = cookieStore.get(CART_COOKIE)?.value;
    const cartId = raw ? normalizeCartId(raw) : undefined;

    if (!cartId) {
        return NextResponse.json({ error: "Missing cartId" }, { status: 400 });
    }

    const data = await shopifyFetch<CartLinesUpdateResp>({
        query: CART_LINES_UPDATE,
        variables: {
            cartId,
            lines: [{ id: lineId, quantity }],
        },
        cache: "no-store",
    });

    const errors = data.cartLinesUpdate.userErrors;

    if (errors?.length) {
        return NextResponse.json({ error: errors[0].message }, { status: 400 });
    }

    return NextResponse.json({
        cart: data.cartLinesUpdate.cart,
        debug: {
            cartIdUsed: cartId,
            lineId,
            quantityRequested: quantity,
            firstLineIds: data.cartLinesUpdate.cart?.lines?.nodes?.slice(0, 5)?.map((l: any) => ({
                id: l.id,
                qty: l.quantity,
            })),
        },
    });

}
