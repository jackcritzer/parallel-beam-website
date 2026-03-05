export default function Card({
    title,
    children
}: {
    title: string;
    children: React.ReactNode
}) {
    return (
        <section className="rounded-2xl border border-black/10 bg-white/70 p-5">
            <h2 className="text-lg font-semibold text-black">{title}</h2>
            <div className="mt-2 text-black/70 leading-relaxed">{children}</div>
        </section>
    );
}
