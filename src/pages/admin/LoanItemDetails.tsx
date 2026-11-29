import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "@/services/api";

const LoanItemDetails: React.FC = () => {
 interface LoanTotalAmtHistory {
  amountHistoryId: number;
  paymentMethod: string;
  paymentType: string;
  amount: number;
  paymentDate: string;
  loanId: number;
  description: string;
}

  // Main order interface
  interface LoanItem {
    loanId: number;
    loanDate: string; // ISO date string
    metal: string;
    itemName: string;

    gross_weight: number;
    net_weight: number;
    rate_of_interest: number;

    total_amount: number;
    paid_amount: number;

    due_amount: number;
    paid_interest_amount: number;

    due_interest_amount: number;
    active_month_count: number;

    deliveryStatus: number;
    lastInterestUpdateDate: number;

    itemStatus: string;

    loanTotalAmtHistories: LoanTotalAmtHistory[];

    version: number;
  }

  const location = useLocation();
  const navigate = useNavigate();

  const { loanId } = useParams<{ loanId: string }>();
  const numericItemId = Number(loanId); // convert to number

  const { loanCustomerId, loanCustomer, items } = location.state || {};

  const [item, setItem] = useState<LoanItem | null>(null);
  const [loading, setLoading] = useState(true);

const [editingTx, setEditingTx] =
  useState<LoanTotalAmtHistory | null>(null);

const [editAmount, setEditAmount] = useState("");

const [saving, setSaving] = useState(false);

  // Assuming you already have an Order interface
  // interface Order { ... }



const handleEditTransaction = async () => {
  if (!editingTx || !item || saving) return;

  const amount = Number(editAmount);

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Enter a valid amount greater than zero");
    return;
  }

  setSaving(true);

  try {
    await api.put(
      `/admin/loan-transactions/${editingTx.amountHistoryId}`,
      {
        amount,
        loanVersion: item.version,
      }
    );

    alert("Transaction updated successfully");
    setEditingTx(null);
    await fetchItemDetails();

  } catch (error: any) {
    alert(
      error.response?.data?.message ||
      "Unable to update transaction. Refresh and try again."
    );
  } finally {
    setSaving(false);
  }
};

const handleDeleteTransaction = async (
  tx: LoanTotalAmtHistory
) => {
  if (!item || saving) return;

  const confirmed = window.confirm(
    `Delete the ${tx.paymentType} transaction of ₹${tx.amount}?`
  );

  if (!confirmed) return;

  setSaving(true);
  console.log("DELETE DEBUG:", {
  transactionId: tx.amountHistoryId,
  loanId: item.loanId,
  loanVersion: item.version,
});

  try {
    await api.delete(
      `/admin/loan-transactions/${tx.amountHistoryId}`,
      {
        params: { loanVersion: item.version },
      }
    );

    alert("Transaction deleted successfully");
    await fetchItemDetails();

  } catch (error: any) {
    alert(
      error.response?.data?.message ||
      "Unable to delete transaction. Refresh and try again."
    );
  } finally {
    setSaving(false);
  }
};


const fetchItemDetails = async () => {
  try {
    if (!numericItemId) return;

    const token = localStorage.getItem("token");

    const response = await api.get<LoanItem>(
      `/admin/getLoanItemByLoanId/${numericItemId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setItem(response.data);

  } catch (err) {
    console.error("Error fetching loan item:", err);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  void fetchItemDetails();
}, [numericItemId]);



const formatLoanAge = (
  loanDate: string | null | undefined
): string => {
  if (!loanDate) return "-";

  const start = new Date(loanDate);

  if (Number.isNaN(start.getTime())) return "-";

  const now = new Date();

  // Compare calendar dates, not hours/minutes.
  const startDay = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  );

  const todayDay = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const elapsedDays = Math.max(
    0,
    Math.floor((todayDay - startDay) / 86400000)
  );

  const months = Math.floor(elapsedDays / 30);
  const days = elapsedDays % 30;

  if (months > 0 && days > 0) {
    return `${months} months + ${days} days`;
  }

  if (months > 0) {
    return `${months} months`;
  }

  return `${days} days`;
};





  if (loading) return <div className="p-6 text-center">Loading...</div>;
  if (!item) return <div className="p-6 text-center">Item not found</div>;


  
  const displayField = (
    label: string,
    value: string | number | boolean | null | undefined,
  ) => (
    <div className="flex justify-between border-b py-1 text-sm">
      <span className="font-medium text-gray-600">{label}:</span>
      <span className="text-gray-800">{String(value)}</span>
    </div>
  );

  return (
  <div className="min-h-screen bg-[#f5f5f5] p-3 pb-24 md:flex md:items-center md:justify-center md:p-8 dark:bg-[#1a1b1f]">
    <div className="relative w-full rounded-3xl bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-[#3b0764] p-4 pt-16 text-white shadow-2xl md:max-w-6xl md:p-10">
      <button
        onClick={() => {
          const from = localStorage.getItem("from");

          if (from === "LoanItems") {
            navigate("/admin/loanItems", {
              state: { showItemsList: true, loanCustomerId },
            });
          } else if (from === "BillLoanDetails") {
            const stored = sessionStorage.getItem("itemsState");
            const parsed = stored ? JSON.parse(stored) : null;
            const restoredItems = parsed?.items || [];

            navigate("/admin/bill-loan-details", {
              state: {
                showItemsList: true,
                loanCustomerId,
                items: restoredItems,
              },
            });
          } else {
            navigate("/admin");
          }
        }}
        className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 text-xs font-bold text-white md:rounded-lg md:py-1 md:text-sm"
      >
        ✕ Close
      </button>

      <h1 className="mb-6 text-[22px] font-extrabold leading-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 md:mb-8 md:text-3xl">
        Loan Item Details (#{item.loanId})
      </h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8 md:mb-10">
        <div className="rounded-2xl bg-white/10 p-4 md:border-r md:border-purple-300/40 md:bg-transparent md:pr-6">
          {[
  ["Loan Date", new Date(item.loanDate).toLocaleDateString("en-GB")],
  ["Loan Age", formatLoanAge(item.loanDate)],
  ["Item Name", item.itemName],
  ["Metal", item.metal],
  ["Gross Weight", item.gross_weight],
  ["Net Weight", item.net_weight],
  ["Rate of Interest", item.rate_of_interest],
  ["Total Amount", item.total_amount],
].map(([label, value]) => (
            <div
              key={label}
              className="mb-2 flex items-start justify-between gap-3 border-b border-white/10 pb-2 text-sm md:block md:border-0 md:pb-0 md:text-lg"
            >
              <span className="font-semibold text-purple-300">{label}:</span>
              <span
  className={`text-right font-bold md:text-left ${
    label === "Loan Age"
      ? "text-orange-400"
      : "text-emerald-300"
  }`}
>
  {value || "—"}
</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white/10 p-4 md:bg-transparent md:pl-6">
          {[
            ["Paid Amount", item.paid_amount],
            ["Due Amount", item.due_amount],
            ["Paid Interest Amount", item.paid_interest_amount],
            ["Due Interest Amount", item.due_interest_amount],
            ["Active Month Count", item.active_month_count],
            ["Item Status", item.itemStatus || "Not Packed"],
            ["Delivery Status", item.deliveryStatus],
          ].map(([label, value]) => (
            <div
              key={label}
              className="mb-2 flex items-start justify-between gap-3 border-b border-white/10 pb-2 text-sm md:block md:border-0 md:pb-0 md:text-lg"
            >
              <span className="font-semibold text-pink-300">{label}:</span>
              <span className="text-right font-bold text-yellow-300 md:text-left">
                {value || "—"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {item.loanTotalAmtHistories?.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-4 text-xl font-bold text-purple-300 md:text-2xl">
            Transactions
          </h2>

          <div className="space-y-3 md:hidden">
            {item.loanTotalAmtHistories.map((tx) => (
              <div
                key={tx.amountHistoryId}
                className="rounded-2xl bg-white/10 p-4"
              >
                <div className="text-lg font-bold text-emerald-300">
  Paid Amount: ₹{tx.amount}
</div>

<div className="mt-1 text-sm text-red-300">
  Payment Method: {tx.paymentMethod}
</div>

<div className="mt-1 text-sm text-yellow-300">
  Payment Type: {tx.paymentType}
</div>

<div className="mt-1 text-sm text-blue-300">
  Description: {tx.description || "—"}
</div>

<div className="mt-1 text-xs text-gray-300">
  Payment Date: {new Date(tx.paymentDate).toLocaleDateString("en-GB")}
</div>

<div className="mt-4 flex gap-3">
  <button
    type="button"
    disabled={saving}
    onClick={() => {
      setEditingTx(tx);
      setEditAmount(String(tx.amount));
    }}
    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  >
    ✏️ Edit
  </button>

  <button
    type="button"
    disabled={saving}
    onClick={() => handleDeleteTransaction(tx)}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  >
    🗑 Delete
  </button>
</div>

              </div>
            ))}
          </div>
          

          <ul className="mb-10 hidden list-disc space-y-2 pl-5 md:block">
            {item.loanTotalAmtHistories.map((tx) => (
       <li
  key={tx.amountHistoryId}
  className="rounded-xl border border-white/10 bg-white/5 p-4"
>
  <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm md:text-base">
    
    <div>
      <span className="font-semibold text-cyan-300">
        Paid Amount:
      </span>{" "}
      ₹{tx.amount}
    </div>

    <div>
      <span className="font-semibold text-red-300">
        Method:
      </span>{" "}
      {tx.paymentMethod}
    </div>

    <div>
      <span className="font-semibold text-yellow-300">
        Type:
      </span>{" "}
      {tx.paymentType}
    </div>
    <div>
      <span className="font-semibold text-blue-300">
        Description:
      </span>{" "}
      {tx.description || "—"}
    </div>

    <div>
      <span className="font-semibold text-purple-300">
        Date:
      </span>{" "}
      {new Date(tx.paymentDate).toLocaleDateString("en-GB")}
    </div>
    
<div className="col-span-2 mt-3 flex gap-3">
  <button
    type="button"
    disabled={saving}
    onClick={() => {
      setEditingTx(tx);
      setEditAmount(String(tx.amount));
    }}
    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  >
    ✏️ Edit
  </button>

  <button
    type="button"
    disabled={saving}
    onClick={() => handleDeleteTransaction(tx)}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  >
    🗑 Delete
  </button>
</div>


  </div>
</li>
            ))}
         
          </ul>
        </div>
      )}

      {/* EDIT TRANSACTION POPUP */}
      {editingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-gray-900 shadow-2xl">

            <h2 className="mb-4 text-xl font-bold">
              Edit Loan Transaction
            </h2>

            <p className="mb-2 text-sm">
              Transaction ID: {editingTx.amountHistoryId}
            </p>

            <p className="mb-2 text-sm">
              Payment Type: {editingTx.paymentType}
            </p>

            <p className="mb-4 text-sm">
              Previous Amount: ₹{editingTx.amount}
            </p>

            <label className="mb-2 block font-semibold">
              New Amount
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3"
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditingTx(null)}
                className="rounded-lg bg-gray-200 px-4 py-2"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleEditTransaction}
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  </div>
);
};

export default LoanItemDetails;

