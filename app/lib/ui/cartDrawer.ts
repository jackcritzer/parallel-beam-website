// app/lib/ui/cartDrawer.ts
"use client";

const OPEN_EVENT = "pb:cart-drawer-open";
const CLOSE_EVENT = "pb:cart-drawer-close";

export function openCartDrawer() {
    window.dispatchEvent(new Event(OPEN_EVENT));
}

export function closeCartDrawer() {
    window.dispatchEvent(new Event(CLOSE_EVENT));
}

export function onCartDrawerOpen(handler: () => void) {
    window.addEventListener(OPEN_EVENT, handler);
    return () => window.removeEventListener(OPEN_EVENT, handler);
}

export function onCartDrawerClose(handler: () => void) {
    window.addEventListener(CLOSE_EVENT, handler);
    return () => window.removeEventListener(CLOSE_EVENT, handler);
}
