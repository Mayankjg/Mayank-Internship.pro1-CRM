export default function SettingsLoading() {
    return (
        <div className="space-y-4">
            <div className="h-5 w-48 animate-pulse rounded bg-gray-200" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="rounded-xl border bg-white p-5 shadow-sm">
                        <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                        <div className="mt-3 h-3 w-full animate-pulse rounded bg-gray-100" />
                        <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-gray-100" />
                    </div>
                ))}
            </div>
        </div>
    );
}
