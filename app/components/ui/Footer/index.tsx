// app/components/ui/Footer/index.tsx
import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t border-black/10 bg-[#f3f4f5]">
            <div className="mx-auto max-w-6xl px-5 py-8 lg:px-4 lg:py-10">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
                    {/* Brand */}
                    <div className="lg:col-span-5">
                        <div className="text-lg font-semibold text-black">Parallel Beam</div>
                        <p className="mt-2 text-sm text-black/70 max-w-md">
                            CNC fixtures, engineered tools, and small-run shop projects.
                            Designed, prototyped, and built in our shop.
                        </p>

                        <div className="mt-4 text-xs text-black/50">
                            © {new Date().getFullYear()} Parallel Beam LLC
                        </div>
                    </div>

                    {/* Store */}
                    <div className="lg:col-span-3">
                        <div className="text-sm font-semibold text-black">Store</div>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li>
                                <Link className="text-black/70 hover:text-black" href="/shop">
                                    Shop
                                </Link>
                            </li>
                            <li>
                                <Link className="text-black/70 hover:text-black" href="/cart">
                                    Cart
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Help */}
                    <div className="lg:col-span-4">
                        <div className="text-sm font-semibold text-black">Support</div>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li>
                                <Link className="text-black/70 hover:text-black" href="/shipping">
                                    Shipping
                                </Link>
                            </li>
                            <li>
                                <Link className="text-black/70 hover:text-black" href="/returns">
                                    Returns
                                </Link>
                            </li>
                            <li>
                                <Link className="text-black/70 hover:text-black" href="/support">
                                    Support
                                </Link>
                            </li>
                            <li>
                                <Link className="text-black/70 hover:text-black" href="/contact">
                                    Contact
                                </Link>
                            </li>
                        </ul>

                        <div className="mt-5 text-xs text-black/40">
                            Secure checkout powered by Shopify.
                        </div>
                    </div>
                </div>

                {/* Bottom row */}
                <div className="mt-10 flex flex-col gap-3 border-t border-black/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-black/50">
                        Built and supported in-house.
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                        <Link className="text-black/60 hover:text-black" href="/policies/privacy">
                            Privacy Policy
                        </Link>
                        <Link className="text-black/60 hover:text-black" href="/policies/terms">
                            Terms of Service
                        </Link>
                        <Link className="text-black/60 hover:text-black" href="/policies/shipping">
                            Shipping Policy
                        </Link>
                        <Link className="text-black/60 hover:text-black" href="/policies/returns">
                            Returns
                        </Link>
                        <Link className="text-black/60 hover:text-black" href="/support">
                            Support
                        </Link>
                    </div>
                </div>

                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <a
                        className="underline underline-offset-4 text-xs text-black/70"
                        href="mailto:support@parallelbeam.com"
                    >
                        support@parallelbeam.com
                    </a>
                </div>
            </div>
        </footer>
    );
}