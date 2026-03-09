export default function Container({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <div className="mx-auto w-full max-w-7xl px-3 sm:px-2 lg:px-8 py-2 lg:py-0 sm:py-5 flex flex-col justify-start items-center overflow-x-hidden">
            {children}
        </div>
    )
}