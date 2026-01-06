"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getReceiptDetails, Receipt, ReceiptItem } from "@/lib/api/receipts";
import ReceiptHeader from "./components/ReceiptHeader";
import AddItemPanel from "./components/AddItemPanel/index";
import ReceiptItemsTable from "./components/ReceiptItemsTable";

export default function ReceiptDetailsPage() {
    const { id } = useParams();

    const [receipt, setReceipt] = useState<Receipt | null>(null);
    const [items, setItems] = useState<ReceiptItem[]>([]);

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        if (!id) return;
        const data = await getReceiptDetails(Number(id));
        if (data) {
            setReceipt(data.receipt);
            setItems(data.items || []);
        }
    };

    if (!id) return null;

    // app/add-item/[id]/page.tsx

    return (
        <div className="h-screen bg-gray-100 flex flex-col font-sans overflow-hidden print:bg-white print:h-auto print:overflow-visible">

            {/* Add 'print:hidden' to header */}
            <div className="print:hidden">
                <ReceiptHeader receipt={receipt} />
            </div>

            {/* Add 'print:hidden' to the scanner panel */}
            <div className="print:hidden">
                <AddItemPanel
                    receiptId={Number(id)}
                    onSuccess={loadData}
                />
            </div>

            {/* The table handles its own print styles */}
            <ReceiptItemsTable items={items} />
        </div>
    );
}