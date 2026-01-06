"use client";

import { InventoryItem } from "@/lib/api/inventory";
import { useSettings } from "@/lib/contexts/SettingsContext"; // Hook

interface Props {
    items: InventoryItem[];
    loading: boolean;
    page: number;
    totalPages: number;
    onPageChange: (p: number) => void;
}

export default function InventoryTable({ items, loading, page, totalPages, onPageChange }: Props) {
    const { t } = useSettings();

    // --- HELPER TO TRANSLATE UNITS ---
    const getUnitLabel = (type: string) => {
        switch (type) {
            case "single": return t("define_item.unit_single");
            case "single-wholesale": return t("define_item.unit_wholesale");
            case "single-packet": return t("define_item.unit_packet");
            case "single-packet-wholesale": return t("define_item.unit_packet_wholesale");
            case "kg": return t("define_item.unit_kg");
            case "cm": return t("define_item.unit_cm");
            case "m": return t("define_item.unit_m");
            default: return type;
        }
    };

    return (
        <div className="flex flex-col h-full bg-white border border-gray-400">
            {/* Table Area */}
            <div className="flex-1 overflow-auto relative">
                {loading && (
                    <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center">
                        <span className="font-bold text-sm uppercase animate-pulse">
                            {t("inventory.table.loading")}
                        </span>
                    </div>
                )}

                <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead className="bg-gray-100 border-b border-gray-400 sticky top-0 z-0 shadow-sm">
                        <tr>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase w-12 text-center">
                                {t("inventory.table.id")}
                            </th>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase min-w-[150px]">
                                {t("inventory.table.name")}
                            </th>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase w-24 text-center">
                                {t("inventory.table.unit")}
                            </th>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase text-right w-24">
                                {t("inventory.table.cost")}
                            </th>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase text-right w-24">
                                {t("inventory.table.sell_price")}
                            </th>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase text-right w-24">
                                {t("inventory.table.whl_price")}
                            </th>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase text-right w-24">
                                {t("inventory.table.pkt_price")}
                            </th>
                            <th className="p-2 border-r border-gray-300 text-xs font-bold uppercase text-center w-20">
                                {t("inventory.table.stock")}
                            </th>
                            <th className="p-2 text-xs font-bold uppercase w-24 text-center">
                                {t("inventory.table.expiry")}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-sm">
                        {items.length === 0 ? (
                            <tr><td colSpan={9} className="p-8 text-center text-gray-500 italic">
                                {t("inventory.table.no_data")}
                            </td></tr>
                        ) : (
                            items.map((item) => {
                                const isLowStock = (item.current_quantity || 0) <= (item.alert_quantity || 0);
                                return (
                                    <tr key={item.id} className="hover:bg-blue-50 group">
                                        <td className="p-2 border-r border-gray-100 text-center text-gray-500 text-xs font-mono">{item.id}</td>
                                        <td className="p-2 border-r border-gray-100 font-bold text-gray-800">{item.name}</td>

                                        {/* TRANSLATED UNIT */}
                                        <td className="p-2 border-r border-gray-100 text-center text-[10px] font-bold uppercase">
                                            {getUnitLabel(item.unit_type)}
                                        </td>

                                        <td className="p-2 border-r border-gray-100 text-right font-mono text-gray-600">
                                            {(item.cost_price || 0).toLocaleString()}
                                        </td>
                                        <td className="p-2 border-r border-gray-100 text-right font-mono font-bold text-black">
                                            {(item.single_price || 0).toLocaleString()}
                                        </td>
                                        <td className="p-2 border-r border-gray-100 text-right font-mono text-gray-600">
                                            {(item.wholesale_price || 0).toLocaleString()}
                                        </td>
                                        <td className="p-2 border-r border-gray-100 text-right font-mono text-gray-600">
                                            {(item.packet_price || 0).toLocaleString()}
                                        </td>

                                        <td className={`p-2 border-r border-gray-100 text-center font-bold ${isLowStock ? "text-red-600 bg-red-50" : "text-green-700"}`}>
                                            {item.current_quantity || 0}
                                        </td>
                                        <td className="p-2 text-center text-xs font-mono">
                                            {item.expiration_date || "-"}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            <div className="border-t border-gray-400 p-2 bg-gray-50 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-600">
                    {t("inventory.table.total_pages")}: {totalPages}
                </span>
                <div className="flex gap-1">
                    <button
                        disabled={page <= 1}
                        onClick={() => onPageChange(page - 1)}
                        className="px-3 py-1 bg-white border border-gray-400 text-xs font-bold hover:bg-gray-100 disabled:opacity-50"
                    >
                        {t("inventory.table.prev")}
                    </button>
                    <span className="px-3 py-1 text-xs font-bold flex items-center bg-white border border-gray-400">
                        {page}
                    </span>
                    <button
                        disabled={page >= totalPages}
                        onClick={() => onPageChange(page + 1)}
                        className="px-3 py-1 bg-white border border-gray-400 text-xs font-bold hover:bg-gray-100 disabled:opacity-50"
                    >
                        {t("inventory.table.next")}
                    </button>
                </div>
            </div>
        </div>
    );
}