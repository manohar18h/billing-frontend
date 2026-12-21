

import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "@/services/api";

interface BookingDepositResponse {
  amount?: number | string | null;
  goldWeight?: number | string | null;
  goldRate?: number | string | null;
  paymentMethod?: string | null;
  description?: string | null;
}

const LoanItemDetails: React.FC = () => {
 interface LoanTotalAmtHistory {
  amountHistoryId: number;
  paymentMethod: string;
  paymentType: string;
  amount: number;
  paymentDate: string;
  loanId: number;
  description: string;
   bookingDepositId?: number | null;

    // Booking Deposit details
  goldWeight?: number | null;
  goldRate?: number | null;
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

    bookingBenefitAccrued?: number;
bookingBenefitPaid?: number;
bookingLastAccrualDate?: string;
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

const [editingBookingTx, setEditingBookingTx] =
  useState<LoanTotalAmtHistory | null>(null);

const [bookingDepositForm, setBookingDepositForm] = useState({
  amount: "",
  goldWeight: "",
  goldRate: "",
  paymentMethod: "Cash",
  description: "",
});

  // Assuming you already have an Order interface
  // interface Order { ... }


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

    console.log(
  "FULL LOAN ITEM API RESPONSE:",
  response.data
);

console.log(
  "BOOKING TRANSACTION HISTORY:",
  response.data.loanTotalAmtHistories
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



const openEditBookingDeposit = async (
  tx: LoanTotalAmtHistory
) => {
  if (!tx.bookingDepositId) {
    alert(
      "This Booking Deposit has no linked deposit record. Editing is not available."
    );
    return;
  }

  try {
    setSaving(true);

    // Requires a backend GET endpoint returning the BookingDeposit record.
   const response = await api.get<BookingDepositResponse>(
  `/admin/booking-deposit/${tx.bookingDepositId}`
);

const deposit = response.data;

    setEditingBookingTx(tx);

    setBookingDepositForm({
      amount: String(deposit.amount ?? tx.amount),
      goldWeight: String(deposit.goldWeight ?? ""),
      goldRate: String(deposit.goldRate ?? ""),
      paymentMethod: deposit.paymentMethod ?? tx.paymentMethod ?? "Cash",
      description: deposit.description ?? tx.description ?? "",
    });
  } catch (error: any) {
    console.error("Unable to load Booking Deposit:", error);

    alert(
      error.response?.data?.message ||
      "Unable to load Booking Deposit details."
    );
  } finally {
    setSaving(false);
  }
};

const handleUpdateBookingDeposit = async () => {
  if (!editingBookingTx || !item || saving) return;

  const amount = Number(bookingDepositForm.amount);
  const goldWeight = Number(bookingDepositForm.goldWeight);
  const goldRate = Number(bookingDepositForm.goldRate);

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isFinite(goldWeight) ||
    goldWeight <= 0 ||
    !Number.isFinite(goldRate) ||
    goldRate <= 0
  ) {
    alert("Enter valid amount, weight and rate.");
    return;
  }

  if (!bookingDepositForm.paymentMethod) {
    alert("Select payment method.");
    return;
  }

  setSaving(true);

  try {
    await api.put(
      `/admin/booking-deposit/${editingBookingTx.amountHistoryId}`,
      {
        deposit: {
          amount: Number(amount.toFixed(2)),
          goldWeight,
          goldRate,
          paymentMethod: bookingDepositForm.paymentMethod,
          description: bookingDepositForm.description,
        },
        loanVersion: item.version,
      }
    );

    alert("Booking Deposit updated successfully.");

    setEditingBookingTx(null);

    await fetchItemDetails();
  } catch (error: any) {
    console.error("Booking Deposit update failed:", error);

    alert(
      error.response?.data?.message ||
      "Unable to update Booking Deposit."
    );
  } finally {
    setSaving(false);
  }
};

const handleDeleteBookingDeposit = async (
  tx: LoanTotalAmtHistory
) => {
  if (!item || saving) return;

  if (!tx.bookingDepositId) {
    alert("This deposit has no linked deposit record.");
    return;
  }

  const confirmed = window.confirm(
    `Delete Booking Deposit of ₹${tx.amount}?`
  );

  if (!confirmed) return;

  setSaving(true);

  try {
    await api.delete(
      `/admin/booking-deposit/${tx.amountHistoryId}`,
      {
        params: {
          loanVersion: item.version,
        },
      }
    );

    alert("Booking Deposit deleted successfully.");

    await fetchItemDetails();
  } catch (error: any) {
    console.error("Booking Deposit deletion failed:", error);

    alert(
      error.response?.data?.message ||
      "Unable to delete Booking Deposit."
    );
  } finally {
    setSaving(false);
  }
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

const isBooking =
  String(item?.itemName || "")
    .split(",")
    .some((name) => name.trim().toLowerCase() === "booking");

// Booking benefit calculations
const earnedBenefit = Number(item.bookingBenefitAccrued ?? 0);
const paidBenefit = Number(item.bookingBenefitPaid ?? 0);
const dueBenefit = Math.max(0, earnedBenefit - paidBenefit);    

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


{isBooking ? (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8 md:mb-10">

    <div className="rounded-2xl bg-white/10 p-4">
      {[
        ["Booking Date", new Date(item.loanDate).toLocaleDateString("en-GB")],
        ["Loan Age", formatLoanAge(item.loanDate)],
        ["Item Name", item.itemName],
        ["Metal", item.metal],
        ["Gross Weight", item.gross_weight],
        ["Net Weight", item.net_weight],
        ["Booking Rate", item.rate_of_interest],
        ["Booking Principal", item.total_amount],
      ].map(([label, value]) => (
        <div key={label} className="mb-3 flex justify-between border-b border-white/10 pb-2">
          <span className="font-semibold text-purple-300">{label}:</span>
          <span
  className={`font-bold ${
    label === "Loan Age" ? "text-orange-400" : "text-emerald-300"
  }`}
>
  {value ?? "—"}
</span>
        </div>
      ))}
    </div>

    <div className="rounded-2xl bg-white/10 p-4">
      {[
  ["Remaining Principal", item.due_amount],
  ["Earned Benefit", earnedBenefit.toFixed(2)],
  ["Paid Benefit", paidBenefit.toFixed(2)],
  ["Due Benefit", dueBenefit.toFixed(2)],
  ["Last Benefit Update", item.bookingLastAccrualDate],
  ["Item Status", item.itemStatus || "Not Packed"],
  ["Delivery Status", item.deliveryStatus],
].map(([label, value]) => (
        <div key={label} className="mb-3 flex justify-between border-b border-white/10 pb-2">
          <span className="font-semibold text-pink-300">{label}:</span>
          <span className="font-bold text-yellow-300">{value ?? "—"}</span>
        </div>
      ))}
    </div>

  </div>
) : (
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
)}


     

      {item.loanTotalAmtHistories?.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-4 text-xl font-bold text-purple-300 md:text-2xl">
            Transactions
          </h2>

          <div className="space-y-3 md:hidden">
           {item.loanTotalAmtHistories.map((tx) => {
  console.log("BOOKING TRANSACTION DEBUG:", {
    paymentType: tx.paymentType,
    amountHistoryId: tx.amountHistoryId,
    bookingDepositId: tx.bookingDepositId,
  });

  return (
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

{tx.paymentType === "Booking Deposit" && (
  <>
    <div className="mt-1 text-sm text-emerald-300">
      Gold Weight: {tx.goldWeight ?? "—"} grams
    </div>

    <div className="mt-1 text-sm text-orange-300">
      Gold Rate: ₹{tx.goldRate ?? "—"} / 10 grams
    </div>
  </>
)}

<div className="mt-1 text-sm text-blue-300">
  Description: {tx.description || "—"}
</div>

<div className="mt-1 text-xs text-gray-300">
  Payment Date: {new Date(tx.paymentDate).toLocaleDateString("en-GB")}
</div>

<div className="mt-4 flex gap-3">
  {tx.paymentType === "Booking Deposit" ? (
    <>
      <button
        type="button"
        disabled={saving}
        onClick={() => void openEditBookingDeposit(tx)}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        ✏️ Edit Deposit
      </button>

      <button
        type="button"
       disabled={saving}
        onClick={() => void handleDeleteBookingDeposit(tx)}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        🗑 Delete Deposit
      </button>
    </>
  ) : (
    <>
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
    </>
  )}
</div>

             </div>
);
})}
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

{/* Show metal weight and rate only for Booking Deposit */}
{tx.paymentType === "Booking Deposit" && (
  <>
    <div>
      <span className="font-semibold text-emerald-300">
        Gold Weight:
      </span>{" "}
      {tx.goldWeight ?? "—"} grams
    </div>

    <div>
      <span className="font-semibold text-orange-300">
        Gold Rate:
      </span>{" "}
      ₹{tx.goldRate ?? "—"} / 10 grams
    </div>
  </>
)}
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
  {tx.paymentType === "Booking Deposit" ? (
    <>
      <button
        type="button"
        disabled={saving}
        onClick={() => void openEditBookingDeposit(tx)}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        ✏️ Edit Deposit
      </button>

      <button
        type="button"
        disabled={saving}
        onClick={() => void handleDeleteBookingDeposit(tx)}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        🗑 Delete Deposit
      </button>
    </>
  ) : (
    <>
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
    </>
  )}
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

      {/* EDIT BOOKING DEPOSIT POPUP */}
{editingBookingTx && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 text-gray-900 shadow-2xl">

      <h2 className="mb-4 text-xl font-bold">
        Edit Booking Deposit
      </h2>

      <p className="mb-4 text-sm">
        Transaction ID: {editingBookingTx.amountHistoryId}
      </p>

      <label className="mb-1 block font-semibold">
        Gold Weight (grams)
      </label>

      <input
        type="number"
        min="0"
        step="any"
        value={bookingDepositForm.goldWeight}
        onChange={(e) =>
          setBookingDepositForm((prev) => ({
            ...prev,
            goldWeight: e.target.value,
          }))
        }
        className="mb-3 w-full rounded-lg border border-gray-300 p-3"
      />

      <label className="mb-1 block font-semibold">
        Gold Rate (per 10 grams)
      </label>

      <input
        type="number"
        min="0"
        step="any"
        value={bookingDepositForm.goldRate}
        onChange={(e) =>
          setBookingDepositForm((prev) => ({
            ...prev,
            goldRate: e.target.value,
          }))
        }
        className="mb-3 w-full rounded-lg border border-gray-300 p-3"
      />

      <label className="mb-1 block font-semibold">
        Deposit Amount
      </label>

      <input
        type="number"
        min="0"
        step="0.01"
        value={bookingDepositForm.amount}
        onChange={(e) =>
          setBookingDepositForm((prev) => ({
            ...prev,
            amount: e.target.value,
          }))
        }
        className="mb-3 w-full rounded-lg border border-gray-300 p-3"
      />

      <label className="mb-1 block font-semibold">
        Payment Method
      </label>

      <select
        value={bookingDepositForm.paymentMethod}
        onChange={(e) =>
          setBookingDepositForm((prev) => ({
            ...prev,
            paymentMethod: e.target.value,
          }))
        }
        className="mb-3 w-full rounded-lg border border-gray-300 p-3"
      >
        <option value="Cash">Cash</option>
        <option value="Phone Pay">Phone Pay</option>
      </select>

      <label className="mb-1 block font-semibold">
        Description
      </label>

      <textarea
        value={bookingDepositForm.description}
        onChange={(e) =>
          setBookingDepositForm((prev) => ({
            ...prev,
            description: e.target.value,
          }))
        }
        className="mb-4 w-full rounded-lg border border-gray-300 p-3"
        rows={3}
      />

      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => setEditingBookingTx(null)}
          className="rounded-lg bg-gray-200 px-4 py-2"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleUpdateBookingDeposit()}
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Update Deposit"}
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

