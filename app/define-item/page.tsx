"use client";

import { useState, useRef } from "react";
import { getItemByBarcode, createItem, updateItem } from "@/lib/api/items";
import { Item } from "./config/types";
import DefineHeader from "./components/DefineHeader";
import BasicInfo from "./components/BasicInfo";
import PricingStock from "./components/PricingStock";
import BarcodeSection from "./components/BarcodeSection";

// 1. IMPORT CONTEXT
import { useSettings } from "@/lib/contexts/SettingsContext";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const getTodayDate = () => new Date().toISOString().split('T')[0];

const INITIAL_STATE: Item = {
    name: "",
    unit_type: "single",
    current_quantity: 0,
    alert_quantity: 0,
    expiration_date: getTodayDate(),
    cost_price: 0,
    single_price: 0,
    wholesale_price: 0,
    packet_cost_price: 0,
    packet_price: 0,
    packet_wholesale_price: 0,
    packet_quantity: 0,
    unit_per_packet: 0,
    barcodes: [],
};

export default function DefineItemPage() {
    // 2. USE CONTEXT DIRECTLY
    const { t, settings } = useSettings();
    const isRtl = settings.appLanguage === 'ar' || settings.appLanguage === 'ku';

    const [searchBarcode, setSearchBarcode] = useState("");
    const [item, setItem] = useState<Item>(INITIAL_STATE);
    const [isUpdateMode, setIsUpdateMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState("");
    const [isErrorOpen, setIsErrorOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Refs
    const nameRef = useRef<HTMLInputElement>(null);
    const dateRef = useRef<HTMLInputElement>(null);
    const alertRef = useRef<HTMLInputElement>(null);
    const qtyRef = useRef<HTMLInputElement>(null);
    const costRef = useRef<HTMLInputElement>(null);
    const singleSellRef = useRef<HTMLInputElement>(null);
    const singleWholesaleRef = useRef<HTMLInputElement>(null);
    const packetUnitRef = useRef<HTMLInputElement>(null);
    const packetQtyRef = useRef<HTMLInputElement>(null);
    const packetCostRef = useRef<HTMLInputElement>(null);
    const packetSellRef = useRef<HTMLInputElement>(null);
    const unitRef = useRef<HTMLSelectElement>(null);

    const handleFocusSelect = (e: React.FocusEvent<HTMLInputElement>) => e.target.select();

    const handleEnterKey = (currentField: string) => {
        const isPacketType = ["single-packet", "single-packet-wholesale"].includes(item.unit_type);
        const isWholesale = ["single-wholesale", "single-packet-wholesale"].includes(item.unit_type);

        switch (currentField) {
            case "name": dateRef.current?.focus(); break;
            case "date": alertRef.current?.focus(); break;
            case "alert":
                if (isPacketType) packetUnitRef.current?.focus();
                else qtyRef.current?.focus();
                break;
            case "packetUnit": packetQtyRef.current?.focus(); break;
            case "packetQty": packetCostRef.current?.focus(); break;
            case "packetCost": packetSellRef.current?.focus(); break;
            case "packetSell": singleSellRef.current?.focus(); break;
            case "qty": costRef.current?.focus(); break;
            case "cost": singleSellRef.current?.focus(); break;
            case "singleSell":
                if (isWholesale) singleWholesaleRef.current?.focus();
                break;
            default: break;
        }
    };

    const handleScan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchBarcode) return;
        setLoading(true);
        setMsg("");

        try {
            const foundItem = await getItemByBarcode(searchBarcode);
            if (foundItem) {
                const safeItem = {
                    ...foundItem,
                    expiration_date: foundItem.expiration_date ? foundItem.expiration_date.split('T')[0] : getTodayDate()
                };
                setItem(safeItem);
                setIsUpdateMode(true);
                // TRANSLATION USE
                setMsg(t("define_item.item_found"));
                setTimeout(() => nameRef.current?.focus(), 100);
            } else {
                setItem({ ...INITIAL_STATE, barcodes: [searchBarcode] });
                setIsUpdateMode(false);
                // TRANSLATION USE
                setMsg(t("define_item.new_item"));
                setTimeout(() => nameRef.current?.focus(), 100);
            }
        } catch (error) {
            console.error(error);
        }
        setLoading(false);
    };

    const handleSave = async () => {
        setLoading(true);
        setMsg("");

        try {
            let result;
            if (isUpdateMode && item.id) {
                result = await updateItem(item.id, item);
            } else {
                result = await createItem(item);
            }

            // CHECK RESULT:
            // Because your API 'catches' the error and returns undefined/void,
            // the code execution continues here (it does NOT jump to 'catch' below).
            if (result) {
                // Success Case
                setMsg(isUpdateMode ? t("define_item.update_success") : t("define_item.save_success"));
            } else {
                // Failure Case
                // We know it failed because result is undefined.
                // Since we cannot read the real error object (your API hid it), 
                // we manually set the message we want to show.

                setErrorMessage("Failed to create item"); // Or use t("define_item.error_save")
                setIsErrorOpen(true);
            }

        } catch (error) {
            // This block will ONLY run if there is a critical network failure (e.g., internet disconnected)
            // or a bug in this specific function. It will NOT catch the API error because the API file swallowed it.
            console.error("Critical component error:", error);
            setErrorMessage(t("define_item.error_unexpected"));
            setIsErrorOpen(true);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: keyof Item, value: any) => {
        setItem((prev) => ({ ...prev, [field]: value }));
    };

    const handleBarcodesChange = (newBarcodes: string[]) => {
        setItem((prev) => ({ ...prev, barcodes: newBarcodes }));
    };

    return (
        <div className="min-h-screen flex flex-col font-sans" dir={isRtl ? 'rtl' : 'ltr'}>

            <DefineHeader />

            <Dialog open={isErrorOpen} onOpenChange={setIsErrorOpen}>
                <DialogContent className="bg-white">
                    <DialogHeader>
                        <DialogTitle className="text-red-600 font-bold">{t("define_item.error_title")}</DialogTitle>
                        <DialogDescription className="text-gray-700 font-medium pt-2">
                            {errorMessage}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-end mt-4">
                        <button
                            onClick={() => setIsErrorOpen(false)}
                            className="bg-gray-200 text-gray-800 px-4 py-2 rounded font-bold hover:bg-gray-300"
                        >
                            {t("define_item.close")}
                        </button>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-2 p-3 mx-auto w-full">
                {/* COL 1 - No translations passed */}
                <BasicInfo
                    item={item}
                    handleChange={handleChange}
                    searchBarcode={searchBarcode}
                    setSearchBarcode={setSearchBarcode}
                    handleScan={handleScan}
                    msg={msg}
                    refs={{ nameRef, dateRef, alertRef, unitRef }}
                    onEnter={handleEnterKey}
                    onFocusSelect={handleFocusSelect}
                />

                {/* COL 2 - No translations passed */}
                <PricingStock
                    item={item}
                    handleChange={handleChange}
                    refs={{
                        qtyRef, costRef, singleSellRef, singleWholesaleRef,
                        packetUnitRef, packetQtyRef, packetCostRef, packetSellRef
                    }}
                    onEnter={handleEnterKey}
                    onFocusSelect={handleFocusSelect}
                />

                {/* COL 3 - No translations passed */}
                <BarcodeSection
                    barcodes={item.barcodes}
                    setBarcodes={handleBarcodesChange}
                    loading={loading}
                    onSave={handleSave}
                    isUpdateMode={isUpdateMode}
                    name={item.name}
                />
            </div>
        </div>
    );
}