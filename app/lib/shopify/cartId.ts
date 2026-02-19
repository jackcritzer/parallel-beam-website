export function normalizeCartId(raw: string) {
    // Fix any accidental backslash or gid:\ prefix issues
    // Examples fixed:
    // gid:\shopify\Cart\abc?key=123  -> gid://shopify/Cart/abc?key=123
    // gid:\\shopify\\Cart\\...       -> gid://shopify/Cart/...
    let s = raw.trim();

    // If it starts with gid:\ turn into gid://
    if (s.startsWith("gid:\\")) s = s.replace(/^gid:\\+/, "gid://");

    // Convert any remaining backslashes to forward slashes
    s = s.replaceAll("\\", "/");

    // If it is gid:/shopify/... make it gid://shopify/...
    s = s.replace(/^gid:\/(?!\/)/, "gid://");

    return s;
}
