"use client";

import { useEffect, useState } from "react";
// Make sure getCompanies matches your new API signature
import { getCompanies, Company } from "@/lib/api/companies";
import { getReceipts, createReceipt, Receipt, PaginationMeta } from "@/lib/api/receipts";
import SaleHeader from "./components/SaleHeader";
import CompanySection from "./components/CompanySection";
import ReceiptList from "./components/ReceiptList";

export default function SalePage() {
    // Data State
    const [companies, setCompanies] = useState<Company[]>([]);
    const [receipts, setReceipts] = useState<Receipt[]>([]);

    // Pagination State (Default Meta)
    const [meta, setMeta] = useState<PaginationMeta>({
        current_page: 1,
        per_page: 20,
        total_items: 0,
        total_pages: 1
    });

    // Selection State
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

    // Loading States
    const [isTableLoading, setIsTableLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    // 1. Load Companies (FIXED)
    useEffect(() => {
        const fetchCompanies = async () => {
            // We fetch with a larger limit (e.g., 100) so the dropdown has data
            // Or you can implement server-side search in the dropdown later
            const res = await getCompanies("", 1, 100);

            if (res && res.data) {
                setCompanies(res.data); // Extract .data array here
            }
        };

        fetchCompanies();
    }, []);

    // 2. Load Receipts (When selection changes)
    useEffect(() => {
        // Reset to page 1 when changing company
        const id = selectedCompany ? selectedCompany.id : undefined;
        loadReceipts(id, 1);
    }, [selectedCompany]);

    const loadReceipts = async (companyId?: number, page: number = 1) => {
        setIsTableLoading(true);
        const res = await getReceipts(companyId, page);

        if (res.status === "success") {
            setReceipts(res.data);
            setMeta(res.meta);
        } else {
            setReceipts([]);
            setMeta({ current_page: 1, per_page: 20, total_items: 0, total_pages: 1 });
        }
        setIsTableLoading(false);
    };

    // Handle Page Change from Table
    const handlePageChange = (newPage: number) => {
        const id = selectedCompany ? selectedCompany.id : undefined;
        loadReceipts(id, newPage);
    };

    // 3. Create Receipt Logic
    const handleCreate = async (paymentType: string, amount: number) => {
        // Check if selectedCompany AND selectedCompany.id exist
        if (!selectedCompany || !selectedCompany.id) return;

        setIsCreating(true);

        const userStr = localStorage.getItem("pos_user");
        const userId = userStr ? JSON.parse(userStr).id : 1;

        const success = await createReceipt({
            company_id: selectedCompany.id,
            user_id: userId,
            payment_type: paymentType,
            paid_amount: amount
        });

        if (success) {
            // Refresh list for the specific company (Page 1)
            loadReceipts(selectedCompany.id, 1);
        } else {
            alert("Failed to create receipt");
        }
        setIsCreating(false);
    };

    return (
        <div className="min-h-screen flex flex-col font-sans bg-gray-100">
            <SaleHeader />

            <div className="flex-1 flex flex-col p-3 mx-auto w-full gap-2 h-[calc(100vh-54px)]">

                {/* SECTION 1: Company Selector & Creation Form */}
                <div className="shrink-0">
                    <CompanySection
                        companies={companies}
                        selectedCompany={selectedCompany}
                        onSelectCompany={setSelectedCompany}
                        onCreateReceipt={handleCreate}
                        loading={isCreating}
                    />
                </div>

                {/* SECTION 2: Receipt List */}
                <ReceiptList
                    receipts={receipts}
                    meta={meta}
                    loading={isTableLoading}
                    title={selectedCompany ? `${selectedCompany.name} Receipts` : "All Receipts"}
                    onPageChange={handlePageChange}
                />
            </div>
        </div>
    );
}