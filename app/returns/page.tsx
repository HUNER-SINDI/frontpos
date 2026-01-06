"use client";

import { useState } from "react";
import { addReturnItem, getReturnDetails, ReturnDetail } from "@/lib/api/returns";
// 1. IMPORT EXACT MATCH FUNCTION
import { getItemByBarcode } from "@/lib/api/items";
import { useSettings } from "@/lib/contexts/SettingsContext";

// Local Components
import ReturnHeader from "./components/ReturnHeader";
import ReturnSidebar from "./components/ReturnSidebar";
import ReturnTable from "./components/ReturnTable";
import ReturnFooter from "./components/ReturnFooter";

export default function CreateReturnPage() {
    const { t } = useSettings();

    // State
    const [returnId, setReturnId] = useState<number>(0);
    const [details, setDetails] = useState<ReturnDetail | null>(null);
    const [loading, setLoading] = useState(false);

    const refreshDetails = async (id: number) => {
        const data = await getReturnDetails(id);
        setDetails(data);
    };

    // Main Logic
    const handleAddItem = async (barcode: string, unitType: string, qty: number, restock: boolean) => {
        if (!barcode) return;
        setLoading(true);

        try {
            // 2. USE EXACT MATCH SEARCH
            // This ensures scanning '1' only returns item with barcode '1', not '10'
            const item = await getItemByBarcode(barcode);

            if (!item) {
                alert(t("returns.alerts.not_found"));
                setLoading(false);
                return;
            }

            // 3. Get User
            const userStr = localStorage.getItem("pos_user");
            const userId = userStr ? JSON.parse(userStr).id : 1;

            // 4. Add to Return API
            const result = await addReturnItem(returnId, {
                user_id: userId,
                item_id: item.id,
                unit_type: unitType,
                quantity: qty,
                restock: restock
            });

            if (result && result.return_id) {
                // Update ID if new
                if (returnId === 0) setReturnId(result.return_id);

                // Refresh Table
                await refreshDetails(result.return_id);
            } else {
                alert(t("returns.alerts.fail_add"));
            }
        } catch (err) {
            console.error(err);
            alert(t("returns.alerts.error"));
        }
        setLoading(false);
    };

    return (
        <div className="h-screen flex flex-col bg-gray-100 font-sans">

            {/* Header */}
            <ReturnHeader returnId={returnId} />

            {/* Main Layout */}
            <div className="flex-1 flex overflow-hidden p-2 gap-2">

                {/* Left Sidebar (Form) */}
                <ReturnSidebar
                    onAdd={handleAddItem}
                    loading={loading}
                />

                {/* Right Content (Table + Footer) */}
                <div className="flex-1 flex flex-col bg-white border border-gray-400">

                    <ReturnTable items={details?.items || []} />

                    <ReturnFooter
                        itemCount={(details?.items || []).length}
                        totalAmount={details?.return_info?.total_refund || 0}
                    />
                </div>
            </div>
        </div>
    );
}