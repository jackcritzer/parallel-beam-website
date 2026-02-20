import Image from "next/image";
import Link from "next/link";

// MIDDLE LINKS DATA
interface ProductType {
    id: number;
    section: string;
    links: Array<{ label: string; href: string }>;
}

const footerSections: ProductType[] = [
    {
        id: 1,
        section: "Menu",
        links: [
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: "Cart", href: "/cart" },
            { label: "Contact", href: "/#contact-section" },
        ],
    },
    {
        id: 2,
        section: "Support",
        links: [
            { label: "Shipping", href: "/shipping" },
            { label: "Returns", href: "/returns" },
            { label: "Support", href: "/support" },
        ],
    },
    {
        id: 3,
        section: "Company",
        links: [
            { label: "About Us", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "FAQ", href: "/faq" },
        ],
    },
];

const Footer = () => {
    return (
        <div className="bg-black" id="footer">
            <div className="mx-auto max-w-2xl pt-4 pb-16 px-4 sm:px-6 lg:max-w-7xl lg:px-8">
                <div className="mt-24 grid grid-cols-1 gap-y-10 gap-x-16 sm:grid-cols-2 lg:grid-cols-12 xl:gap-x-8">
                    {/* COLUMN-1 */}
                    <div className="col-span-4">
                        <h3 className="text-white text-4xl font-semibold leading-9 mb-4 lg:mb-20">
                            Parallel Beam LLC.
                        </h3>

                        <div className="flex gap-4">
                            <div className="footer-icons">
                                <Link href="https://facebook.com" aria-label="Facebook">
                                    <Image src={"/images/footer/vec.svg"} alt="facebook" width={15} height={20} />
                                </Link>
                            </div>
                            <div className="footer-icons">
                                <Link href="https://twitter.com" aria-label="Twitter">
                                    <Image src={"/images/footer/twitter.svg"} alt="twitter" width={20} height={20} />
                                </Link>
                            </div>
                            <div className="footer-icons">
                                <Link href="https://instagram.com" aria-label="Instagram">
                                    <Image src={"/images/footer/instagram.svg"} alt="instagram" width={20} height={20} />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* LINK COLUMNS */}
                    {footerSections.map((section) => (
                        <div key={section.id} className="group relative col-span-2">
                            <p className="text-white text-xl font-extrabold mb-9">{section.section}</p>
                            <ul>
                                {section.links.map((item) => (
                                    <li key={item.href} className="mb-5">
                                        <Link
                                            href={item.href}
                                            className="text-white text-lg font-normal mb-6 space-links hover:text-white/80 transition"
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* All Rights Reserved */}
            <div className="mx-auto max-w-2xl lg:max-w-7xl">
                <div className="pt-5 pb-5 px-4 sm:px-6 lg:px-4 border-solid border-t border-footer">
                    <div className="mt-4 grid grid-cols-1 gap-y-10 gap-x-16 sm:grid-cols-2 xl:gap-x-8">
                        <div>
                            <h3 className="text-center md:text-start text-offwhite text-lg">
                                Copyright 2026
                            </h3>
                        </div>

                        <div className="flex justify-center md:justify-end">
                            {/* If you don't have these pages yet, you can leave them as "#" or hide them. */}
                            <Link href="/privacy">
                                <h3 className="text-offwhite pr-6 hover:text-white/80 transition">
                                    Privacy Policy
                                </h3>
                            </Link>
                            <Link href="/terms">
                                <h3 className="text-offwhite pl-6 border-solid border-l border-footer hover:text-white/80 transition">
                                    Terms &amp; Conditions
                                </h3>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Footer;