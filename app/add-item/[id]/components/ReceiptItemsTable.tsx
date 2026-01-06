"use client";

import React from "react";
import { ReceiptItem } from "@/lib/api/receipts";
import { Printer } from "lucide-react";
import PrintReceiptItem from "./PrintReceiptItem";
import { useSettings } from "@/lib/contexts/SettingsContext";

interface Props {
    items: ReceiptItem[];
}

export default function ReceiptItemsTable({ items }: Props) {
    const { t } = useSettings();

    // Helper: 0 -> "-"
    const fmt = (val: number, isCurrency = false) => {
        if (!val || val === 0) return <span className="text-gray-300">-</span>;
        return isCurrency ? val.toLocaleString() : val;
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="flex-1 m-4 flex flex-col font-sans">

            {/* --- CONTROLS --- */}
            <div className="flex justify-between items-center mb-4 print:hidden">
                <h3 className="font-bold text-lg">{t("add_item.items_title")}</h3>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-black text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-800 transition-colors shadow-md"
                >
                    <Printer size={18} />
                    {t("add_item.print")}
                </button>
            </div>

            {/* --- SCREEN VIEW --- */}
            <div className="bg-white border border-gray-300 shadow-sm rounded-sm overflow-auto h-[600px] print:hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-100 text-xs font-bold text-gray-700 uppercase sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="p-3 border-b text-center w-12">#</th>
                            <th className="p-3 border-b">{t("add_item.item_name_label")}</th>
                            <th className="p-3 border-b text-center">{t("add_item.unit_label")}</th>
                            <th className="p-3 border-b text-center bg-yellow-50">{t("add_item.qty_label")}</th>
                            <th className="p-3 border-b text-center bg-blue-50">{t("add_item.pkt_qty_label")}</th>
                            <th className="p-3 border-b text-right">{t("add_item.cost_label")}</th>
                            <th className="p-3 border-b text-right">{t("add_item.price_label")}</th>
                            <th className="p-3 border-b text-right">{t("add_item.whl_label")}</th>
                            <th className="p-3 border-b text-right">{t("add_item.pkt_cost_label")}</th>
                            <th className="p-3 border-b text-right">{t("add_item.pkt_price_label")}</th>
                            <th className="p-3 border-b text-right">{t("add_item.pkt_whl_label")}</th>
                            <th className="p-3 border-b text-center">{t("add_item.expires_label")}</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {items.length === 0 ? (
                            <tr>
                                <td colSpan={12} className="p-10 text-center italic text-gray-500">
                                    {t("add_item.no_items_added")}
                                </td>
                            </tr>
                        ) : (
                            items.map((item, idx) => (
                                <tr key={item.id} className={`hover:bg-gray-50 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                                    <td className="p-3 border-b text-center text-gray-500 font-mono text-xs">
                                        {idx + 1}
                                    </td>
                                    <td className="p-3 border-b font-medium">{item.item_name}</td>
                                    <td className="p-3 border-b text-center text-xs uppercase">{item.unit_type}</td>
                                    <td className="p-3 border-b text-center font-bold">{fmt(item.quantity)}</td>
                                    <td className="p-3 border-b text-center font-bold text-blue-700">{fmt(item.packet_quantity)}</td>
                                    <td className="p-3 border-b text-right">{fmt(item.cost_price, true)}</td>
                                    <td className="p-3 border-b text-right">{fmt(item.single_price, true)}</td>
                                    <td className="p-3 border-b text-right">{fmt(item.wholesale_price, true)}</td>
                                    <td className="p-3 border-b text-right">{fmt(item.packet_cost_price, true)}</td>
                                    <td className="p-3 border-b text-right">{fmt(item.packet_price, true)}</td>
                                    <td className="p-3 border-b text-right">{fmt(item.packet_wholesale_price, true)}</td>
                                    <td className="p-3 border-b text-center text-xs">{item.expiration_date}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* --- PRINT COMPONENT --- */}
            <PrintReceiptItem items={items} />

        </div>
    );
}