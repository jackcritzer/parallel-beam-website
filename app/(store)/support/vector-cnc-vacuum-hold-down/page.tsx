// app/(store)/support/vector-cnc-vacuum-hold-down/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { basicMetadata } from "@/lib/seo";
import Container from "@/app/components/ui/Container";

export const metadata: Metadata = basicMetadata(
    "Vacuum Pressure Foot Support",
    "Quick Start and full Installation & Operation Guide for the Vacuum Pressure Foot."
);

function SectionCard({
    id,
    title,
    children,
}: {
    id?: string;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section
            id={id}
            className="rounded-2xl border border-black/10 bg-white/70 p-5 scroll-mt-28"
        >
            <h2 className="text-lg font-semibold text-black">{title}</h2>
            <div className="mt-3 text-black/70 leading-relaxed">{children}</div>
        </section>
    );
}

function TocLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <a
            href={href}
            className="text-sm text-black/70 underline underline-offset-4 hover:text-black"
        >
            {children}
        </a>
    );
}

export default function VacuumPressureFootSupportPage() {
    const quickStartPdfHref = "/guides/vacuum-pressure-foot-quick-start.pdf";

    return (
        <Container>
            <div className="max-w-3xl">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="text-xs uppercase tracking-wide text-black/50">
                            Support Guide
                        </div>
                        <h1 className="mt-2 text-3xl font-semibold text-black">
                            Vacuum Pressure Foot
                        </h1>
                        <p className="mt-3 text-black/70">
                            Quick Start (printable) plus the full Installation & Operation Guide.
                        </p>
                    </div>

                    <div className="pt-1">
                        <Link
                            href="/support"
                            className="text-sm text-black underline underline-offset-4"
                        >
                            Back to Support
                        </Link>
                    </div>
                </div>

                {/* Quick Start (separate and explicit) */}
                <div className="mt-6 space-y-6">
                    <SectionCard id="quick-start" title="Quick Start (Printable)">
                        <p className="text-sm">
                            This is the 1-page version intended to be printed and included in the box.
                        </p>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <a
                                href={quickStartPdfHref}
                                className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black px-5 py-2 text-sm font-medium text-white hover:bg-black/90"
                                target="_blank"
                                rel="noreferrer"
                            >
                                Download Quick Start PDF
                            </a>

                            <a
                                href={quickStartPdfHref}
                                className="text-sm text-black underline underline-offset-4"
                                target="_blank"
                                rel="noreferrer"
                            >
                                Open in new tab
                            </a>
                        </div>

                        <div className="mt-5 rounded-xl border border-black/10 bg-white p-4">
                            <div className="text-sm font-medium text-black">Quick Start (5 minutes)</div>
                            <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-black/70">
                                <li>Confirm spindle size (65mm or 80mm).</li>
                                <li>Clamp adapter evenly around spindle. Do not overtighten.</li>
                                <li>Seat magnetic base onto adapter until fully seated.</li>
                                <li>Insert 2.5-inch hose cuff fully into port.</li>
                                <li>Lower spindle until foot contacts material. Set Z offset accordingly.</li>
                            </ol>

                            <div className="mt-4 text-sm font-medium text-black">Safety reminder</div>
                            <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                                <li>Power off before installation.</li>
                                <li>Ensure secure clamping.</li>
                                <li>Avoid aggressive hose side-load.</li>
                            </ul>

                            <div className="mt-4 text-xs text-black/60">
                                Recommended for thin sheet materials. Not intended for heavy roughing passes.
                            </div>
                        </div>
                    </SectionCard>

                    {/* Full Guide (web version) */}
                    <SectionCard id="full-guide" title="Full Installation & Operation Guide">
                        <p className="text-sm">
                            Use this when you want the details: installation steps, hose routing, maintenance, and operating guidance.
                        </p>

                        <div className="mt-4 rounded-xl border border-black/10 bg-white p-4">
                            <div className="text-sm font-medium text-black">Contents</div>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                <TocLink href="#overview">1. Product overview</TocLink>
                                <TocLink href="#installation">2. Installation</TocLink>
                                <TocLink href="#operating">3. Operating guidelines</TocLink>
                                <TocLink href="#hose-routing">4. Hose routing</TocLink>
                                <TocLink href="#tool-changes">5. Removing base for tool changes</TocLink>
                                <TocLink href="#surface-prep">6. Surface preparation</TocLink>
                                <TocLink href="#maintenance">7. Maintenance</TocLink>
                                <TocLink href="#specs">8. Specifications</TocLink>
                                <TocLink href="#safety">9. Safety</TocLink>
                                <TocLink href="#support">Support</TocLink>
                            </div>
                        </div>
                    </SectionCard>

                    <SectionCard id="overview" title="1. Product overview">
                        <p className="text-sm">
                            The Vacuum Pressure Foot is a spindle-mounted accessory designed to apply downward spring pressure and
                            improve surface contact when machining thin sheet materials.
                        </p>

                        <div className="mt-4">
                            <div className="text-sm font-medium text-black">The system consists of</div>
                            <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                                <li>Spindle adapter (65mm or 80mm)</li>
                                <li>Magnetic pressure base</li>
                                <li>Internal compression spring</li>
                                <li>Vacuum port (2.5-inch hose cuff fit)</li>
                            </ul>
                        </div>

                        <div className="mt-4">
                            <div className="text-sm font-medium text-black">Intended use</div>
                            <p className="mt-2 text-sm text-black/70">
                                Thin sheet materials requiring improved hold-down and surface stability.
                            </p>
                        </div>

                        <div className="mt-4">
                            <div className="text-sm font-medium text-black">Not intended for</div>
                            <p className="mt-2 text-sm text-black/70">
                                Heavy roughing passes or aggressive material removal.
                            </p>
                        </div>
                    </SectionCard>

                    <SectionCard id="installation" title="2. Installation">
                        <div className="space-y-5">
                            <div>
                                <div className="text-sm font-semibold text-black">Step 1: Confirm spindle size</div>
                                <p className="mt-2 text-sm text-black/70">
                                    Verify your spindle diameter matches the adapter (65mm or 80mm).
                                </p>
                                <p className="mt-2 text-sm text-black/70">
                                    The adapter must clamp evenly around the spindle body.
                                </p>
                            </div>

                            <div>
                                <div className="text-sm font-semibold text-black">Step 2: Mount adapter</div>
                                <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-black/70">
                                    <li>Position adapter at desired height.</li>
                                    <li>Tighten evenly.</li>
                                    <li>Do not overtighten.</li>
                                    <li>Ensure adapter sits square to the spindle.</li>
                                </ol>
                                <div className="mt-3 rounded-xl border border-black/10 bg-white p-3 text-sm text-black/70">
                                    <span className="font-medium text-black">Tip:</span> Leave 1–2 inches of vertical adjustment room initially.
                                </div>
                            </div>

                            <div>
                                <div className="text-sm font-semibold text-black">Step 3: Attach magnetic base</div>
                                <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-black/70">
                                    <li>Align base with adapter.</li>
                                    <li>Allow magnets to seat fully.</li>
                                    <li>Confirm full contact and no rocking.</li>
                                </ol>
                                <p className="mt-2 text-sm text-black/70">Remove debris before seating.</p>
                            </div>

                            <div>
                                <div className="text-sm font-semibold text-black">Step 4: Connect vacuum hose</div>
                                <p className="mt-2 text-sm text-black/70">
                                    The port is designed to accept a standard 2.5-inch shop vacuum hose cuff (friction fit).
                                </p>
                                <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                                    <li>Insert hose fully into port.</li>
                                    <li>No threading required.</li>
                                    <li>Avoid aggressive side tension.</li>
                                </ul>
                                <p className="mt-2 text-sm text-black/70">
                                    If the hose applies side-load, re-route for smoother travel.
                                </p>
                            </div>

                            <div>
                                <div className="text-sm font-semibold text-black">Step 5: Set compression height</div>
                                <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-black/70">
                                    <li>Power off machine.</li>
                                    <li>Lower spindle until foot contacts material.</li>
                                    <li>Set Z offset.</li>
                                    <li>Begin test pass at conservative feed rate.</li>
                                </ol>
                                <p className="mt-2 text-sm text-black/70">
                                    Maximum compression travel: approximately 3/4 inch.
                                </p>
                            </div>
                        </div>
                    </SectionCard>

                    <SectionCard id="operating" title="3. Operating guidelines">
                        <div className="text-sm font-medium text-black">Recommended materials</div>
                        <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                            <li>PVC up to 0.5 inch</li>
                            <li>Plywood 1/8 inch</li>
                            <li>Thin sheet goods</li>
                        </ul>

                        <p className="mt-4 text-sm text-black/70">
                            Reduce depth of cut and feed rate if chatter occurs.
                        </p>
                        <p className="mt-2 text-sm text-black/70">
                            The pressure foot improves surface contact but does not replace proper workholding.
                        </p>
                    </SectionCard>

                    <SectionCard id="hose-routing" title="4. Hose routing">
                        <p className="text-sm">Proper hose routing is critical.</p>
                        <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                            <li>Avoid sharp bends.</li>
                            <li>Minimize lateral pull.</li>
                            <li>Ensure gantry travel is unrestricted.</li>
                        </ul>
                        <p className="mt-3 text-sm text-black/70">
                            Excessive hose tension may reduce stability.
                        </p>
                    </SectionCard>

                    <SectionCard id="tool-changes" title="5. Removing base for tool changes">
                        <p className="text-sm">The magnetic base can be removed for:</p>
                        <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                            <li>Tool changes</li>
                            <li>Bit inspection</li>
                            <li>Cleaning</li>
                        </ul>
                        <p className="mt-3 text-sm text-black/70">Re-seat carefully before operation.</p>
                    </SectionCard>

                    <SectionCard id="surface-prep" title="6. Surface preparation">
                        <div className="text-sm font-medium text-black">For best results</div>
                        <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                            <li>Clean material surface.</li>
                            <li>Remove chips under base.</li>
                            <li>Ensure adapter is secure before operation.</li>
                        </ul>
                        <p className="mt-3 text-sm text-black/70">
                            Debris between base and material reduces effectiveness.
                        </p>
                    </SectionCard>

                    <SectionCard id="maintenance" title="7. Maintenance">
                        <p className="text-sm">Periodically inspect:</p>
                        <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-black/70">
                            <li>Magnet seating surfaces</li>
                            <li>Compression spring movement</li>
                            <li>Adapter clamp integrity</li>
                        </ul>
                        <p className="mt-3 text-sm text-black/70">
                            Remove dust buildup from port and base. No lubrication required.
                        </p>
                    </SectionCard>

                    <SectionCard id="specs" title="8. Specifications">
                        <div className="rounded-xl border border-black/10 bg-white p-4">
                            <ul className="space-y-1 text-sm text-black/70">
                                <li><span className="font-medium text-black">Spindle compatibility:</span> 65mm / 80mm</li>
                                <li><span className="font-medium text-black">Vacuum port:</span> 2.5-inch hose cuff (friction fit)</li>
                                <li><span className="font-medium text-black">Compression travel:</span> ~3/4 inch</li>
                                <li><span className="font-medium text-black">Material:</span> PETG (3D printed)</li>
                                <li><span className="font-medium text-black">Design:</span> Two-part system (adapter + magnetic base)</li>
                            </ul>
                        </div>
                    </SectionCard>

                    <SectionCard id="safety" title="9. Safety">
                        <ul className="list-disc pl-5 space-y-1 text-sm text-black/70">
                            <li>Power off machine before installation.</li>
                            <li>Verify secure clamping.</li>
                            <li>Avoid heavy roughing passes.</li>
                            <li>Monitor hose routing during operation.</li>
                        </ul>
                    </SectionCard>

                    <SectionCard id="support" title="Support">
                        <div className="space-y-2 text-sm">
                            <div>
                                <span className="text-black/70">Need help?</span>{" "}
                                <Link href="/contact" className="text-black underline underline-offset-4">
                                    Contact us
                                </Link>
                                .
                            </div>
                            <div className="text-black/70">Email: support@parallelbeam.com</div>
                            <div className="text-black/70">Support hub: parallelbeam.com/support</div>
                        </div>
                    </SectionCard>
                </div>
            </div>
        </Container>
    );
}