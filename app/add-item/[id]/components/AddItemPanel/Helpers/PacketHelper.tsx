"use client";
import React, { useState, useRef } from "react";

interface Props {
    onCalculate: (cost: number, qty: number) => void;
}

export default function PacketHelper({ onCalculate }: Props) {
    // 1. Create Refs for navigation
    const priceRef = useRef<HTMLInputElement>(null);
    const pktQtyRef = useRef<HTMLInputElement>(null);
    const unitRef = useRef<HTMLInputElement>(null);

    const [price, setPrice] = useState("");
    const [units, setUnits] = useState("");
    const [count, setCount] = useState("");

    const handleChange = (p: string, u: string, c: string) => {
        setPrice(p); setUnits(u); setCount(c);

        const pVal = parseFloat(p);
        const uVal = parseFloat(u);
        const cVal = parseFloat(c);

        if (pVal > 0 && uVal > 0) {
            const singleCost = pVal / uVal;
            const totalQty = (cVal || 0) * uVal;
            onCalculate(parseFloat(singleCost.toFixed(2)), totalQty);
        }
    };

    // 2. Helper to switch focus on Enter
    const handleEnter = (e: React.KeyboardEvent, nextRef: React.RefObject<HTMLInputElement | null>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            nextRef.current?.focus();
            nextRef.current?.select(); // Selects text so you can overwrite easily
        }
    };

    return (
        <div className="flex items-end gap-1">
            <div className="">
                <label className="block text-[9px] font-bold text-purple-700 uppercase mb-0.5 text-center">price of packet</label>
                <input
                    ref={priceRef}
                    type="number"
                    placeholder="0"
                    className="w-full h-9 border border-purple-300 px-1 text-center text-xs rounded-none outline-none focus:border-purple-600"
                    value={price}
                    onChange={e => handleChange(e.target.value, units, count)}
                    // Go to Packet Quantity
                    onKeyDown={(e) => handleEnter(e, pktQtyRef)}
                />
            </div>
            <div className="">
                <label className="block text-[9px] font-bold text-purple-700 uppercase mb-0.5 text-center">packet quantity</label>
                <input
                    ref={pktQtyRef}
                    type="number"
                    placeholder="0"
                    className="w-full h-9 border border-purple-300 px-1 text-center text-xs rounded-none outline-none focus:border-purple-600"
                    value={units}
                    onChange={e => handleChange(price, e.target.value, count)}
                    // Go to Unit Per Packet
                    onKeyDown={(e) => handleEnter(e, unitRef)}
                />
            </div>
            <div className="">
                <label className="block text-[9px] font-bold text-purple-700 uppercase mb-0.5 text-center">unit per packet</label>
                <input
                    ref={unitRef}
                    type="number"
                    placeholder="0"
                    className="w-full h-9 border border-purple-300 px-1 text-center text-xs rounded-none outline-none focus:border-purple-600"
                    value={count}
                    onChange={e => handleChange(price, units, e.target.value)}
                    // On last input, Enter will blur (remove focus) to indicate done
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            unitRef.current?.blur();
                        }
                    }}
                />
            </div>
        </div>
    );
}