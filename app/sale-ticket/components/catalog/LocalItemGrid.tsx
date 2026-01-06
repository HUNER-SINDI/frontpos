"use client";

import { useState, useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, LocalItem } from "@/lib/local-db";
import { addItemToSale } from "@/lib/api/sale-ticket";
import { Plus, Trash2, Image as ImageIcon, Tag } from "lucide-react";
// 1. Import Hook
import { useSettings } from "@/lib/contexts/SettingsContext";

interface Props {
    categoryId: number;
    saleId: number | undefined;
    onRefresh: () => void;
    editMode: boolean;
}

export default function LocalItemGrid({ categoryId, saleId, onRefresh, editMode }: Props) {
    // 2. Get translation helper
    const { t } = useSettings();

    const items = useLiveQuery(() => db.items.where({ categoryId }).toArray(), [categoryId]);

    // Add Form State
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [newItem, setNewItem] = useState({
        name: "",
        barcode: "",
        price: "",
        image: "",
        unitType: "single" // Default value
    });
    const fileInputRef = useRef<HTMLInputElement>(null);

    // 1. Handle Item Click
    const handleItemClick = async (item: LocalItem) => {
        if (editMode) return;
        if (!saleId) {
            alert("No active ticket.");
            return;
        }

        // Use the stored unitType from the database
        const success = await addItemToSale(saleId, item.barcode, item.unitType, 1);

        if (success) {
            onRefresh();
        } else {
            // TRANSLATED ALERT: using the existing 'alert_item_not_found' + specific barcode
            alert(`${t("sale_ticket.topbar.alert_item_not_found")}\n(${item.barcode})`);
        }
    };

    // 2. Handle Image Upload
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewItem({ ...newItem, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    // 3. Save Item
    const handleSaveItem = async (e: React.FormEvent) => {
        e.preventDefault();
        await db.items.add({
            categoryId,
            name: newItem.name,
            barcode: newItem.barcode,
            price: parseFloat(newItem.price) || 0,
            image: newItem.image,
            unitType: newItem.unitType // Save selected type
        });
        setIsAddOpen(false);
        // Reset form
        setNewItem({ name: "", barcode: "", price: "", image: "", unitType: "single" });
    };

    // 4. Delete Item
    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        // TRANSLATED CONFIRM
        if (confirm(t("sale_ticket.catalog.prompt_delete_shortcut"))) {
            await db.items.delete(id);
        }
    };

    return (
        <div className="h-full w-full relative p-1 overflow-y-auto">
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-1 content-start">
                {items?.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className={`
                            relative aspect-square border bg-white flex flex-col shadow-sm overflow-hidden select-none group
                            ${editMode ? "border-dashed border-yellow-500 cursor-default" : "border-gray-400 hover:border-blue-600 active:scale-95 cursor-pointer"}
                        `}
                    >
                        {/* --- IMAGE AREA (FIXED FIT) --- */}
                        <div className="flex-1 w-full relative overflow-hidden bg-gray-100">
                            {item.image ? (
                                <div className="h-32 flex items-center justify-center overflow-hidden">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="object-fill"
                                    />
                                </div>

                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <ImageIcon size={24} />
                                </div>
                            )}

                            {/* Unit Type Badge (Overlay) */}
                            {item.unitType !== 'single' && (
                                <div className="absolute top-0 left-0 bg-white text-black text-[8px] font-bold px-1 uppercase border-r border-b border-black/20 z-20">
                                    {/* TRANSLATED BADGES: using topbar keys */}
                                    {item.unitType === 'packet'
                                        ? t("sale_ticket.topbar.unit_packet")
                                        : t("sale_ticket.topbar.unit_wholesale")
                                    }
                                </div>
                            )}
                        </div>

                        {/* Text Area */}
                        <div className="h-10 bg-white border-t border-gray-200 p-1 flex flex-col justify-center text-center relative z-10">
                            <span className="text-[9px] font-bold text-gray-800 leading-tight line-clamp-1">{item.name}</span>
                            <span className="text-[9px] font-mono text-gray-500 font-bold">{item.price.toLocaleString()}</span>
                        </div>

                        {/* Delete Button (Edit Mode) */}
                        {editMode && (
                            <button
                                onClick={(e) => handleDelete(e, item.id!)}
                                className="absolute top-0 right-0 bg-red-600 text-white p-1 hover:bg-red-800 z-20"
                            >
                                <Trash2 size={10} />
                            </button>
                        )}
                    </div>
                ))}

                {/* ADD BUTTON */}
                {editMode && (
                    <button
                        onClick={() => setIsAddOpen(true)}
                        className="aspect-square border-2 border-dashed border-gray-400 flex flex-col items-center justify-center text-gray-400 hover:text-black hover:bg-gray-100 hover:border-black"
                    >
                        <Plus size={24} />
                        {/* TRANSLATED */}
                        <span className="text-[10px] font-bold uppercase mt-1">
                            {t("sale_ticket.catalog.add_item")}
                        </span>
                    </button>
                )}
            </div>

            {/* --- ADD MODAL --- */}
            {isAddOpen && (
                <div className="absolute inset-0 bg-white z-50 p-3 flex flex-col animate-in fade-in">
                    {/* TRANSLATED TITLE */}
                    <h3 className="font-bold text-xs uppercase border-b pb-2 mb-2">
                        {t("sale_ticket.catalog.modal_new_item")}
                    </h3>

                    <form onSubmit={handleSaveItem} className="flex flex-col gap-2 flex-1">

                        {/* Image Upload */}
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="h-20 border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 cursor-pointer hover:bg-gray-100 relative"
                        >
                            {newItem.image ? (
                                <img src={newItem.image} className="h-full w-full object-contain" />
                            ) : (
                                // TRANSLATED
                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <ImageIcon size={14} /> {t("sale_ticket.catalog.upload_image")}
                                </span>
                            )}
                            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        </div>

                        {/* Name */}
                        <div>
                            {/* TRANSLATED */}
                            <label className="text-[10px] font-bold uppercase text-gray-500">
                                {t("sale_ticket.catalog.label_name")}
                            </label>
                            <input required className="w-full h-8 border border-gray-400 px-2 text-sm outline-none focus:border-blue-600"
                                value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })}
                                placeholder={t("sale_ticket.catalog.label_name")} />
                        </div>

                        {/* Barcode */}
                        <div>
                            {/* TRANSLATED */}
                            <label className="text-[10px] font-bold uppercase text-gray-500">
                                {t("sale_ticket.catalog.label_barcode")}
                            </label>
                            <div className="flex gap-1">
                                <input required className="flex-1 h-8 border border-gray-400 px-2 text-sm font-mono outline-none focus:border-blue-600"
                                    value={newItem.barcode} onChange={e => setNewItem({ ...newItem, barcode: e.target.value })}
                                    placeholder={t("sale_ticket.topbar.scan_placeholder")} />
                                <div className="bg-gray-200 px-2 flex items-center border border-gray-400"><Tag size={14} /></div>
                            </div>
                        </div>

                        {/* Unit Type Selection */}
                        <div>
                            {/* TRANSLATED */}
                            <label className="text-[10px] font-bold uppercase text-gray-500">
                                {t("sale_ticket.catalog.label_unit")}
                            </label>
                            <div className="flex gap-1 bg-gray-100 p-1 border border-gray-300">
                                <button
                                    type="button"
                                    onClick={() => setNewItem({ ...newItem, unitType: "single" })}
                                    className={`flex-1 py-1 text-[10px] font-bold uppercase border ${newItem.unitType === "single" ? "bg-black text-white border-black" : "bg-white text-gray-500 border-gray-300"}`}
                                >
                                    {/* TRANSLATED */}
                                    {t("sale_ticket.topbar.unit_single")}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setNewItem({ ...newItem, unitType: "packet" })}
                                    className={`flex-1 py-1 text-[10px] font-bold uppercase border ${newItem.unitType === "packet" ? "bg-black text-white border-black" : "bg-white text-gray-500 border-gray-300"}`}
                                >
                                    {/* TRANSLATED */}
                                    {t("sale_ticket.topbar.unit_packet")}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setNewItem({ ...newItem, unitType: "wholesale" })}
                                    className={`flex-1 py-1 text-[10px] font-bold uppercase border ${newItem.unitType === "wholesale" ? "bg-black text-white border-black" : "bg-white text-gray-500 border-gray-300"}`}
                                >
                                    {/* TRANSLATED */}
                                    {t("sale_ticket.topbar.unit_wholesale")}
                                </button>
                            </div>
                        </div>

                        {/* Price */}
                        <div>
                            {/* TRANSLATED */}
                            <label className="text-[10px] font-bold uppercase text-gray-500">
                                {t("sale_ticket.catalog.label_price")}
                            </label>
                            <input required type="number" step="any" className="w-full h-8 border border-gray-400 px-2 text-sm outline-none focus:border-blue-600"
                                value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} placeholder="0" />
                        </div>

                        <div className="mt-auto flex gap-2">
                            {/* TRANSLATED BUTTONS */}
                            <button type="button" onClick={() => setIsAddOpen(false)} className="flex-1 h-8 bg-gray-200 text-xs font-bold border border-gray-400 hover:bg-gray-300">
                                {t("sale_ticket.catalog.btn_cancel")}
                            </button>
                            <button type="submit" className="flex-1 h-8 bg-black text-white text-xs font-bold border border-black hover:bg-gray-800">
                                {t("sale_ticket.catalog.btn_save")}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}