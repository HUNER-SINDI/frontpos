"use client";

import Link from "next/link";
import { MenuItem } from "./config/menuItems";
// 1. Import Context
import { useSettings } from "@/lib/contexts/SettingsContext";

// --- Internal Component: Single Card ---
function MenuCard({ item }: { item: MenuItem }) {
    // 2. Use Settings Hook
    const { t } = useSettings();

    const isDone = item.isFinished;

    const containerStyle = isDone
        ? "bg-white border-gray-400 hover:bg-blue-50 hover:border-blue-700 text-gray-800"
        : "bg-gray-100 border-gray-300 border-dashed text-gray-500 ";

    const badgeStyle = isDone
        ? "bg-white border-green-600 text-green-700"
        : "bg-white border-orange-500 text-orange-600";

    // 3. Resolve Translation
    // Tries to look up "dashboard_menu.new_item", falls back to item.label if missing
    const translatedLabel = item.transKey
        ? t(`dashboard_menu.${item.transKey}` as any)
        : item.transKey;

    return (
        <Link
            href={item.href}
            className={`
                relative group flex flex-col items-center justify-start text-center
                border p-3 h-40 gap-3
                transition-colors duration-100
                ${containerStyle}
            `}
        >
            {/* Status Badge
            <div className={`absolute top-2 right-2 border px-1 py-0.5 text-[9px] font-bold uppercase ${badgeStyle}`}>
                {isDone ? t("dashboard_menu.status_active" as any) : t("dashboard_menu.status_wip" as any)}
            </div> */}

            {/* Icon Area */}
            <div className="mt-4 p-2 border border-gray-200 bg-white rounded-sm group-hover:border-blue-300 transition-colors">
                <img
                    src={item.imageSrc}
                    alt={translatedLabel}
                    onError={(e) => {
                        e.currentTarget.src = "https://placehold.co/64x64/f1f5f9/64748b?text=IMG";
                    }}
                    className={`w-12 h-12 object-contain ${!isDone && 'grayscale opacity-50'}`}
                />
            </div>

            {/* Label Area */}
            <div className="w-full border-t border-gray-200 pt-2 mt-auto">
                <h2 className="text-sm font-bold uppercase tracking-tight">
                    {translatedLabel}
                </h2>
            </div>
        </Link>
    );
}

// --- Main Component: Grid ---
export default function MenuGrid({ items }: { items: MenuItem[] }) {
    const { t } = useSettings();

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-48 border border-gray-400 bg-gray-50">
                <p className="text-sm font-bold text-gray-600 uppercase">
                    {t("dashboard_menu.no_access" as any)}
                </p>
                <p className="text-xs text-gray-500">
                    {t("dashboard_menu.contact_admin" as any)}
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 p-2">
            {items.map((item, index) => (
                <MenuCard key={index} item={item} />
            ))}
        </div>
    );
}