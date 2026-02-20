// app/(store)/cart/page.tsx
import Container from "@/app/components/ui/Container";
import CartClient from "./CartClient";

import type { Metadata } from "next";
import { basicMetadata } from "@/app/lib/seo";

export const metadata: Metadata = basicMetadata("Cart");

export default function CartPage() {
    // Keep the layout/server wrapper here so you can do metadata and any future SSR pieces.
    return (
        <Container>
            <CartClient />
        </Container>
    );
}