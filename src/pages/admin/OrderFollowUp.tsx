
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";

type TabType = "PENDING" | "TODAY" | "MISSED" | "RETRY" | "UPCOMING";

type CallResultType =
  | "ANSWERED"
  | "CUSTOMER_WILL_VISIT"
  | "CUSTOMER_REQUESTED_CALLBACK"
  | "NO_ANSWER"
  | "BUSY"
  | "NOT_CONNECTED"
  | "SWITCHED_OFF"
  | "ANSWERED_BY_OTHER"
  | "WRONG_NUMBER"
  | "OTHER";

interface OrderItem {
  orderId: number;
  billId: number;
  billNumber?: string;
  itemCode?: string;
  itemName?: string;
  metal?: string;
  grossWeight?: number;
  totalItemAmount?: number;
  paidAmount?: number;
  dueAmount?: number;
  workStatus?: string;
  deliveryStatus?: string;
  followUpType?: string;
  orderDate?: string;
}

interface FollowUpCustomer {
  customerId: number;
  customerName: string;
  phoneNumber: string;
  village?: string;
  totalBills: number;
  eligibleItemCount: number;
  paymentDueBillCount: number;
  pendingDeliveryCount: number;
  totalBillAmount: number;
  totalPaidAmount: number;
  totalDueAmount: number;
  checked?: boolean;
  followUpStatus?: string;
  lastCallResult?: string;
  nextFollowUpDate?: string;
  callCount: number;
  oldestPendingDate?: string;
  eligibleItems: OrderItem[];
}

interface PendingPageResponse {
  content: FollowUpCustomer[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

type SearchType = "BILL" | "PHONE";

type FollowUpFilter =
  | "ALL"
  | "PENDING_DELIVERY"
  | "DELIVERED_DUE";

interface OrderFollowUpDashboardResponse {
  pending: PendingPageResponse;
  today: FollowUpCustomer[];
  missed: FollowUpCustomer[];
  retry: FollowUpCustomer[];
  upcoming: FollowUpCustomer[];
  counts: {
    pending: number;
    today: number;
    missed: number;
    retry: number;
    upcoming: number;
  };
}

const PAGE_SIZE = 25;

const OrderFollowUp: React.FC = () => {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState<TabType>("PENDING");


  const [followUpFilter, setFollowUpFilter] =
  useState<FollowUpFilter>("ALL");

const [dashboardCounts, setDashboardCounts] = useState({
  pending: 0,
  today: 0,
  missed: 0,
  retry: 0,
  upcoming: 0,
});

  const [pending, setPending] = useState<FollowUpCustomer[]>([]);
  const [today, setToday] = useState<FollowUpCustomer[]>([]);
  const [missed, setMissed] = useState<FollowUpCustomer[]>([]);
  const [retry, setRetry] = useState<FollowUpCustomer[]>([]);
  const [upcoming, setUpcoming] = useState<FollowUpCustomer[]>([]);

  const [pendingPage, setPendingPage] = useState(0);
  const [pendingTotalElements, setPendingTotalElements] = useState(0);
  const [pendingTotalPages, setPendingTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchType, setSearchType] = useState<SearchType>("BILL");
  const [searchValue, setSearchValue] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchResult, setSearchResult] = useState<any | null>(null);

  const [callCustomer, setCallCustomer] = useState<FollowUpCustomer | null>(null);
  const [callResult, setCallResult] = useState<CallResultType | "">("");
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");
  const [callNote, setCallNote] = useState("");
  const [savingCall, setSavingCall] = useState(false);
  const [callError, setCallError] = useState("");
  const [callSuccess, setCallSuccess] = useState("");

  const [savingCheckIds, setSavingCheckIds] = useState<Set<number>>(new Set());

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

 

const loadFollowUps = useCallback(async () => {
  if (!token) return;

  setLoading(true);
  setError("");

  try {
    const response =
      await api.get<OrderFollowUpDashboardResponse>(
        `/sales/order-followup/dashboard?filter=${followUpFilter}&page=${pendingPage}&size=${PAGE_SIZE}`,
        authConfig
      );

    const data = response.data;

    // Pending customers with pagination
    setPending(
      Array.isArray(data?.pending?.content)
        ? data.pending.content
        : []
    );

    setPendingTotalElements(
      Number(data?.pending?.totalElements || 0)
    );

    setPendingTotalPages(
      Number(data?.pending?.totalPages || 0)
    );

    // Other four tabs
    setToday(
      Array.isArray(data?.today) ? data.today : []
    );

    setMissed(
      Array.isArray(data?.missed) ? data.missed : []
    );

    setRetry(
      Array.isArray(data?.retry) ? data.retry : []
    );

    setUpcoming(
      Array.isArray(data?.upcoming) ? data.upcoming : []
    );

    // Counts from backend
    setDashboardCounts({
      pending: Number(data?.counts?.pending || 0),
      today: Number(data?.counts?.today || 0),
      missed: Number(data?.counts?.missed || 0),
      retry: Number(data?.counts?.retry || 0),
      upcoming: Number(data?.counts?.upcoming || 0),
    });

  } catch (err) {
    console.error("Orders Follow-up dashboard API failed:", err);

    setError("Unable to load Orders Follow-up dashboard.");

  } finally {
    setLoading(false);
  }
}, [token, followUpFilter, pendingPage]);


  useEffect(() => {
    if (role !== "SALES" || !token) return;
    loadFollowUps();
  }, [role, token, loadFollowUps]);

  if (role !== "SALES") {
    return (
      <div className="p-10 text-center font-bold text-red-600">
        Access Denied
      </div>
    );
  }

const updateOrderDeliveryStatus = async (orderId: number) => {
  if (!window.confirm("Mark this order item as Delivered?")) {
    return;
  }

  try {
    await api.patch(
      `/sales/order-followup/item/${orderId}/delivery-status`,
      { deliveryStatus: "Delivered" },
      authConfig
    );

    alert("Delivery status updated successfully.");

    await loadFollowUps();

    // Refresh full history if it is currently displayed.
    if (searchResult?.phoneNumber) {
      await searchCustomerByPhone(searchResult.phoneNumber);
    }
  } catch (err: any) {
    console.error("Delivery status update failed:", err);

    alert(
      err?.response?.data?.message ||
      "Unable to update delivery status."
    );
  }
};


  const formatMoney = (value: number | null | undefined) =>
    `₹${Math.round(Number(value || 0)).toLocaleString("en-IN")}`;

  const formatDate = (value?: string | null) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getTodayInputDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const setQuickFollowUpDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    setNextFollowUpDate(`${year}-${month}-${day}`);
  };

  const requiresReminderDate =
    callResult === "ANSWERED" ||
    callResult === "CUSTOMER_WILL_VISIT" ||
    callResult === "CUSTOMER_REQUESTED_CALLBACK";

  const openCallDialog = (customer: FollowUpCustomer) => {
    setCallCustomer(customer);
    setCallResult("");
    setNextFollowUpDate("");
    setCallNote("");
    setCallError("");
    setCallSuccess("");
  };

  const closeCallDialog = () => {
    if (savingCall) return;

    setCallCustomer(null);
    setCallResult("");
    setNextFollowUpDate("");
    setCallNote("");
    setCallError("");
    setCallSuccess("");
  };

  const saveCallResult = async () => {
    if (!callCustomer) return;

    if (!callResult) {
      setCallError("Please select the call result.");
      return;
    }

    if (requiresReminderDate && !nextFollowUpDate) {
      setCallError("Please select the reminder date.");
      return;
    }

    try {
      setSavingCall(true);
      setCallError("");
      setCallSuccess("");

      const firstItem = callCustomer.eligibleItems?.[0];

      await api.post(
        "/sales/order-followup/call-result",
        {
          customerId: callCustomer.customerId,
          billId: firstItem?.billId ?? null,
          billNumber: firstItem?.billNumber ?? null,
          orderId: firstItem?.orderId ?? null,
          callResult,
          nextFollowUpDate: nextFollowUpDate || null,
          note: callNote.trim() || null,
        },
        authConfig
      );

      setCallSuccess("Call result saved successfully.");

      await loadFollowUps();

      setTimeout(() => {
        setCallCustomer(null);
        setCallResult("");
        setNextFollowUpDate("");
        setCallNote("");
        setCallError("");
        setCallSuccess("");
      }, 700);
    } catch (err: any) {
      console.error("Failed to save order call result", err);
      setCallError(
        err?.response?.data?.message ||
          err?.response?.data ||
          "Unable to save call result."
      );
    } finally {
      setSavingCall(false);
    }
  };

  const handleSearch = async () => {
    const value = searchValue.trim();

    if (!value) {
      setSearchError(
        searchType === "BILL"
          ? "Enter bill number."
          : "Enter phone number."
      );
      return;
    }

    try {
      setSearching(true);
      setSearchError("");
      setSearchResult(null);

      const url =
        searchType === "BILL"
          ? `/sales/order-followup/search/bill/${encodeURIComponent(value)}`
          : `/sales/order-followup/search/phone/${encodeURIComponent(value)}`;

      const response = await api.get(url, authConfig);
      setSearchResult(response.data);
    } catch (err: any) {
      console.error("Order follow-up search failed", err);
      setSearchError(
        err?.response?.data?.message ||
          "No matching order customer found."
      );
    } finally {
      setSearching(false);
    }
  };



const searchCustomerByPhone = async (phoneNumber: string) => {
  const value = phoneNumber.trim();

  if (!value) return;

  setSearchType("PHONE");
  setSearchValue(value);
  setSearching(true);
  setSearchError("");
  setSearchResult(null);

  window.scrollTo({ top: 0, behavior: "smooth" });

  try {
    const response = await api.get(
      `/sales/order-followup/search/phone/${encodeURIComponent(value)}`,
      authConfig
    );

    setSearchResult(response.data);
  } catch (err: any) {
    console.error("Failed to load customer full history", err);

    setSearchError(
      err?.response?.data?.message ||
      "Unable to load customer full history."
    );
  } finally {
    setSearching(false);
  }
};



  const clearSearch = () => {
    setSearchValue("");
    setSearchResult(null);
    setSearchError("");
  };

  const updateCustomerChecked = async (
    customer: FollowUpCustomer,
    checked: boolean
  ) => {
    const customerId = customer.customerId;
    const tab = activeTab;

    setSavingCheckIds((previous) => {
      const next = new Set(previous);
      next.add(customerId);
      return next;
    });

    try {
      await api.patch(
        `/sales/order-followup/${customerId}/check`,
        { checked, tab },
        authConfig
      );

      const updateList = (list: FollowUpCustomer[]) =>
        list.map((item) =>
          item.customerId === customerId ? { ...item, checked } : item
        );

      switch (tab) {
        case "PENDING":
          setPending(updateList);
          break;
        case "TODAY":
          setToday(updateList);
          break;
        case "MISSED":
          setMissed(updateList);
          break;
        case "RETRY":
          setRetry(updateList);
          break;
        case "UPCOMING":
          setUpcoming(updateList);
          break;
      }
    } catch (err: any) {
      console.error("Failed to update order follow-up checkbox", err);
      alert(
        err?.response?.data?.message ||
          "Unable to update checkbox. Please try again."
      );
    } finally {
      setSavingCheckIds((previous) => {
        const next = new Set(previous);
        next.delete(customerId);
        return next;
      });
    }
  };

  const currentList = () => {
    switch (activeTab) {
      case "TODAY":
        return today;
      case "MISSED":
        return missed;
      case "RETRY":
        return retry;
      case "UPCOMING":
        return upcoming;
      default:
        return pending;
    }
  };

  const tabTitle = () => {
    switch (activeTab) {
      case "TODAY":
        return "Today's Reminders";
      case "MISSED":
        return "Missed Calls";
      case "RETRY":
        return "Retry Customers";
      case "UPCOMING":
        return "Upcoming Reminders";
      default:
        return "Pending Orders Follow-up";
    }
  };

  const CountCard = ({
    label,
    value,
    active,
    onClick,
  }: {
    label: string;
    value: number;
    active: boolean;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left shadow-sm transition hover:shadow-md ${
        active
          ? "border-amber-500 bg-amber-50 ring-2 ring-amber-200"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="text-sm font-semibold text-gray-500">{label}</div>
      <div className="mt-2 text-2xl font-extrabold text-gray-950">
        {value}
      </div>
    </button>
  );

  const InfoBox = ({
    label,
    value,
  }: {
    label: string;
    value: React.ReactNode;
  }) => (
    <div className="rounded-xl bg-gray-50 p-3">
      <div className="text-xs font-semibold text-gray-500">{label}</div>
      <div className="mt-1 font-extrabold text-gray-900">{value ?? "-"}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fff7ed] via-white to-[#f4f0ff] p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-5 rounded-xl bg-gray-950 px-5 py-3 font-bold text-white hover:bg-gray-800"
        >
          ← Back
        </button>

        {/* HEADER */}
        <div className="mb-6 rounded-[28px] bg-gradient-to-r from-gray-950 via-gray-900 to-amber-800 p-6 text-white shadow-xl md:p-8">
          <p className="text-sm font-semibold text-amber-200">
            HAMBIRE JEWELLERY
          </p>
          <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">
            Orders Follow-up
          </h1>
          <p className="mt-2 text-white/70">
            Track customer payment dues, pending deliveries and follow-up calls.
          </p>
        </div>

        {/* SEARCH */}
        <div className="mb-6 rounded-3xl border border-gray-200 bg-white p-5 shadow-lg md:p-6">
          <h2 className="text-xl font-extrabold text-gray-900">
            Search Customer / Order
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Search using bill number or customer phone number.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[220px_1fr_auto_auto]">
            <select
              value={searchType}
              onChange={(e) => {
                setSearchType(e.target.value as SearchType);
                setSearchResult(null);
                setSearchError("");
              }}
              className="rounded-xl border border-gray-300 bg-white px-4 py-3 font-semibold outline-none focus:border-amber-500"
            >
              <option value="BILL">Bill Number</option>
              <option value="PHONE">Phone Number</option>
            </select>

            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={
                searchType === "BILL"
                  ? "Enter bill number"
                  : "Enter phone number"
              }
              className="rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-amber-500"
            />

            <button
              type="button"
              onClick={handleSearch}
              disabled={searching}
              className="rounded-xl bg-amber-600 px-6 py-3 font-bold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {searching ? "Searching..." : "Search"}
            </button>

            {(searchResult || searchValue) && (
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-xl bg-gray-100 px-5 py-3 font-bold text-gray-700 hover:bg-gray-200"
              >
                Clear
              </button>
            )}
          </div>

          {searchError && (
            <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
              {searchError}
            </div>
          )}

          {searchResult && (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="text-sm font-bold uppercase text-amber-700">
                Search Result
              </div>
              <h3 className="mt-1 text-xl font-extrabold text-gray-900">
                {searchResult.customerName}
              </h3>
              <div className="mt-1 text-sm text-gray-600">
                {searchResult.village || "-"} · {searchResult.phoneNumber}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                <InfoBox label="Total Bills" value={searchResult.totalBills} />
                <InfoBox label="Total Items" value={searchResult.totalItems} />
                <InfoBox label="Eligible Items" value={searchResult.eligibleItems} />
                <InfoBox label="Pending Items" value={searchResult.pendingItems} />
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                <InfoBox
                  label="Total Bill Amount"
                  value={formatMoney(searchResult.totalAmount)}
                />
                <InfoBox
                  label="Total Paid"
                  value={formatMoney(searchResult.paidAmount)}
                />
                <InfoBox
                  label="Total Due"
                  value={formatMoney(searchResult.dueAmount)}
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-violet-100 px-3 py-2 text-xs font-bold text-violet-700">
                  {searchResult.followUpStatus || "PENDING"}
                </span>
                <span className="rounded-full bg-blue-100 px-3 py-2 text-xs font-bold text-blue-700">
                  Calls: {searchResult.callCount || 0}
                </span>
                {searchResult.nextFollowUpDate && (
                  <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-blue-700">
                    Next: {formatDate(searchResult.nextFollowUpDate)}
                  </span>
                )}

                
              </div>


<button
  type="button"
  onClick={() => {
    const eligibleItems = (searchResult.bills || []).flatMap(
      (bill: any) =>
        (bill.items || [])
          .filter((item: any) =>
            item.followUpType ||
            (
              String(item.workStatus).toLowerCase() === "done" &&
              String(item.deliveryStatus).toLowerCase() === "pending"
            )
          )
          .map((item: any) => ({
            ...item,
            billId: item.billId ?? bill.billId,
            billNumber: item.billNumber ?? bill.billNumber,
          }))
    );

    openCallDialog({
      customerId: searchResult.customerId,
      customerName: searchResult.customerName,
      phoneNumber: searchResult.phoneNumber,
      village: searchResult.village,
      totalBills: searchResult.totalBills,
      eligibleItemCount: eligibleItems.length,
      paymentDueBillCount: searchResult.bills?.filter(
  (bill: any) =>
    String(bill.deliveryStatus || "").toLowerCase() === "delivered" &&
    Number(bill.billDueAmount || 0) > 0
).length || 0,

pendingDeliveryCount: eligibleItems.filter(
  (item: any) =>
    String(item.workStatus || "").toLowerCase() === "done" &&
    String(item.deliveryStatus || "").toLowerCase() === "pending"
).length,
      totalBillAmount: searchResult.totalAmount,
      totalPaidAmount: searchResult.paidAmount,
      totalDueAmount: searchResult.dueAmount,
      callCount: searchResult.callCount || 0,
      followUpStatus: searchResult.followUpStatus,
      lastCallResult: searchResult.lastCallResult,
      nextFollowUpDate: searchResult.nextFollowUpDate,
      eligibleItems,
    });
  }}
  className="rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
>
  Update Status
</button>


{/* PAYMENT TRANSACTION HISTORY */}
<div className="mt-6">
  <h3 className="mb-3 text-lg font-extrabold">
    Payment Transaction History
  </h3>

  {searchResult.transactionHistory?.length ? (
    <div className="space-y-2">
      {searchResult.transactionHistory.map((transaction: any) => (
        <div
          key={transaction.transactionId}
          className="rounded-xl border border-gray-200 bg-white p-4"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <span className="font-bold text-gray-900">
              {transaction.transactionScope || "Payment"}
            </span>
            <span className="font-extrabold text-green-700">
              {formatMoney(transaction.paidAmount)}
            </span>
          </div>

          <div className="mt-1 text-sm text-gray-600">
            {transaction.billNumber || `Bill #${transaction.billId || "-"}`}
            {transaction.orderId
              ? ` · Order #${transaction.orderId}`
              : ""}
          </div>

          <div className="mt-1 text-xs text-gray-500">
            {transaction.paymentMethod || "-"} ·
            {" "}{transaction.paymentType || "-"} ·
            {" "}{formatDate(transaction.paymentDate)}
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
      No payment transactions found.
    </p>
  )}
</div>

{/* SALES CALL HISTORY */}
<div className="mt-6">
  <h3 className="mb-3 text-lg font-extrabold">
    Sales Call History
  </h3>

  {searchResult.callHistory?.length ? (
    <div className="space-y-2">
      {searchResult.callHistory.map((call: any) => (
        <div
          key={call.historyId}
          className="rounded-xl bg-violet-50 p-4"
        >
          <div className="font-bold text-violet-800">
            {(call.callResult || "-").replaceAll("_", " ")}
          </div>

          <div className="mt-1 text-sm text-gray-600">
            {formatDate(call.calledAt)}
          </div>

          {call.note && (
            <p className="mt-2 text-sm text-gray-700">
              {call.note}
            </p>
          )}

          {call.nextFollowUpDate && (
            <p className="mt-2 text-sm font-semibold text-blue-700">
              Next follow-up: {formatDate(call.nextFollowUpDate)}
            </p>
          )}

          <p className="mt-1 text-xs text-gray-500">
            Called by: {call.calledBy || "-"}
          </p>
        </div>
      ))}
    </div>
  ) : (
    <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
      No call history found.
    </p>
  )}
</div>


              <div className="mt-4 space-y-3">
                {(searchResult.bills || []).map((bill: any) => (
                  <div
                    key={bill.billId}
                    className="rounded-xl border border-gray-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-lg font-extrabold text-violet-800">
                        {bill.billNumber}
                      </div>
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold">
                        {bill.deliveryStatus}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
                      <InfoBox label="Total" value={formatMoney(bill.billTotalAmount)} />
                      <InfoBox label="Paid" value={formatMoney(bill.billPaidAmount)} />
                      <InfoBox label="Due" value={formatMoney(bill.billDueAmount)} />
                      <InfoBox label="Items" value={bill.items?.length || 0} />
                    </div>
                    {(bill.items || []).map((item: any) => (
                      <div
                        key={item.orderId}
                        className="mt-3 rounded-xl bg-gray-50 p-3"
                      >
                        <div className="font-bold">{item.itemName || "-"}</div>
                        <div className="mt-1 text-sm text-gray-600">
                          {item.metal || "-"} · Gross: {item.grossWeight ?? 0} g
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
                          <span className="rounded-lg bg-blue-100 px-2 py-1 text-blue-700">
                            Work: {item.workStatus || "-"}
                          </span>
                          <span className="rounded-lg bg-orange-100 px-2 py-1 text-orange-700">
                            Delivery: {item.deliveryStatus || "-"}
                          </span>
                        </div>
                        {String(item.workStatus).toLowerCase() === "done" &&
 String(item.deliveryStatus).toLowerCase() === "pending" && (
  <button
    type="button"
    onClick={() => updateOrderDeliveryStatus(item.orderId)}
    className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700"
  >
    Mark as Delivered
  </button>
)}
                      </div>
                      
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>



{/* FOLLOW-UP FILTER */}
<div className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">

  <h3 className="mb-3 text-sm font-extrabold text-gray-800">
    Filter Orders Follow-up
  </h3>

  <div className="flex flex-wrap gap-3">

    <button
      type="button"
      onClick={() => {
        setPendingPage(0);
        setFollowUpFilter("ALL");
      }}
      className={`rounded-xl border px-5 py-3 text-sm font-bold transition ${
        followUpFilter === "ALL"
          ? "border-amber-500 bg-amber-500 text-white shadow-md"
          : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
      }`}
    >
      All Follow-ups
    </button>

    <button
      type="button"
      onClick={() => {
        setPendingPage(0);
        setFollowUpFilter("PENDING_DELIVERY");
      }}
      className={`rounded-xl border px-5 py-3 text-sm font-bold transition ${
        followUpFilter === "PENDING_DELIVERY"
          ? "border-green-600 bg-green-600 text-white shadow-md"
          : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
      }`}
    >
      Work Done – Not Delivered
    </button>

    <button
      type="button"
      onClick={() => {
        setPendingPage(0);
        setFollowUpFilter("DELIVERED_DUE");
      }}
      className={`rounded-xl border px-5 py-3 text-sm font-bold transition ${
        followUpFilter === "DELIVERED_DUE"
          ? "border-blue-600 bg-blue-600 text-white shadow-md"
          : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
      }`}
    >
      Delivered – Payment Due
    </button>

  </div>

  <p className="mt-3 text-xs text-gray-500">
    Select a filter to update all five follow-up tabs and their customer counts.
  </p>

</div>

        {/* COUNTS */}
      {/* COUNTS */}
<div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">

  <CountCard
    label="Pending"
    value={dashboardCounts.pending}
    active={activeTab === "PENDING"}
    onClick={() => setActiveTab("PENDING")}
  />

  <CountCard
    label="Today's Reminders"
    value={dashboardCounts.today}
    active={activeTab === "TODAY"}
    onClick={() => setActiveTab("TODAY")}
  />

  <CountCard
    label="Missed Calls"
    value={dashboardCounts.missed}
    active={activeTab === "MISSED"}
    onClick={() => setActiveTab("MISSED")}
  />

  <CountCard
    label="Retry"
    value={dashboardCounts.retry}
    active={activeTab === "RETRY"}
    onClick={() => setActiveTab("RETRY")}
  />

  <CountCard
    label="Upcoming"
    value={dashboardCounts.upcoming}
    active={activeTab === "UPCOMING"}
    onClick={() => setActiveTab("UPCOMING")}
  />

</div>

        {/* CUSTOMER QUEUE */}
        <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-lg md:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">{tabTitle()}</h2>
              <p className="mt-1 text-sm text-gray-500">
                Customers are grouped by customer ID.
              </p>
            </div>
            <button
              type="button"
              onClick={loadFollowUps}
              className="rounded-xl bg-gray-100 px-4 py-2 font-bold text-gray-700 hover:bg-gray-200"
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center font-semibold text-gray-500">
              Loading Orders Follow-up...
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-4 text-center font-semibold text-red-700">
              {error}
            </div>
          ) : currentList().length === 0 ? (
            <div className="rounded-2xl bg-gray-50 py-12 text-center text-gray-500">
              No customers in this section.
            </div>
          ) : (
            <div className="space-y-4">
              {activeTab === "PENDING" && pendingTotalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                  <span className="text-sm font-semibold text-gray-500">
                    Showing {pendingPage * PAGE_SIZE + 1} -{" "}
                    {Math.min((pendingPage + 1) * PAGE_SIZE, pendingTotalElements)}{" "}
                    of {pendingTotalElements}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={pendingPage === 0 || loading}
                      onClick={() => setPendingPage((p) => Math.max(0, p - 1))}
                      className="rounded-xl bg-gray-100 px-4 py-2 font-bold disabled:opacity-40"
                    >
                      ← Previous
                    </button>
                    <span className="rounded-xl bg-gray-950 px-4 py-2 font-bold text-white">
                      {pendingPage + 1} / {pendingTotalPages}
                    </span>
                    <button
                      type="button"
                      disabled={pendingPage >= pendingTotalPages - 1 || loading}
                      onClick={() =>
                        setPendingPage((p) =>
                          Math.min(pendingTotalPages - 1, p + 1)
                        )
                      }
                      className="rounded-xl bg-amber-600 px-4 py-2 font-bold text-white disabled:opacity-40"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {currentList().map((customer, index) => {
                const serialNumber =
                  activeTab === "PENDING"
                    ? pendingPage * PAGE_SIZE + index + 1
                    : index + 1;

                return (
                  <div
                    key={customer.customerId}
                    className="rounded-2xl border border-gray-200 p-4 transition hover:shadow-md md:p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 md:flex-row">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-gray-950 px-2 font-extrabold text-white">
                          {serialNumber}
                        </div>
                        <div>
                          <h3 className="text-xl font-extrabold text-gray-900">
                            {customer.customerName}
                          </h3>
                          <div className="mt-1 text-sm text-gray-500">
                            {customer.village || "-"}
                          </div>
                          <a
                            href={`tel:${customer.phoneNumber}`}
                            className="mt-2 inline-block font-bold text-green-700"
                          >
                            📞 {customer.phoneNumber}
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-700">
                          {customer.followUpStatus || "PENDING"}
                        </span>

                        <label
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold ${
                            customer.checked
                              ? "border-amber-300 bg-amber-50 text-amber-700"
                              : "border-gray-200 bg-gray-50 text-gray-600"
                          } ${
                            savingCheckIds.has(customer.customerId)
                              ? "cursor-wait opacity-50"
                              : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(customer.checked)}
                            disabled={savingCheckIds.has(customer.customerId)}
                            onChange={(e) =>
                              updateCustomerChecked(customer, e.target.checked)
                            }
                            className="sr-only"
                          />
                          <span className="text-xl leading-none">
                            {customer.checked ? "★" : "☆"}
                          </span>
                          {customer.checked ? "Marked" : "Mark"}
                        </label>

                        {customer.nextFollowUpDate && (
                          <span className="rounded-full bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-700">
                            {formatDate(customer.nextFollowUpDate)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                      <InfoBox label="Total Bills" value={customer.totalBills} />
                      <InfoBox
                        label="Payment Due Bills"
                        value={customer.paymentDueBillCount}
                      />
                      <InfoBox
                        label="Pending Delivery Items"
                        value={customer.pendingDeliveryCount}
                      />
                      <InfoBox
                        label="Total Due"
                        value={formatMoney(customer.totalDueAmount)}
                      />
                    </div>

                    <div className="mt-4 space-y-2">
                      {customer.eligibleItems?.map((item) => (
                        <div
                          key={`${item.billId}-${item.orderId}`}
                          className="rounded-xl bg-gray-50 p-3"
                        >
                          <div className="flex flex-wrap justify-between gap-2">
                            <div>
                              <div className="font-bold text-gray-900">
                                {item.itemName || "Order item"}
                              </div>
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-1 text-sm font-extrabold text-violet-800">
                                  {item.billNumber || `Bill #${item.billId}`}
                                </span>
                                <span className="text-sm font-semibold text-gray-500">
                                  {item.metal || "-"}
                                </span>
                                <span className="text-xs text-gray-400">
                                  Order #{item.orderId}
                                </span>
                              </div>
                            </div>

                            <div className="text-right">
                              <div className="font-bold text-orange-700">
                                {formatMoney(item.dueAmount)}
                              </div>
                              <div className="text-xs text-gray-500">
                                Item Due
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                            <span className="rounded-lg bg-blue-100 px-3 py-1 text-blue-700">
                              Work: {item.workStatus || "-"}
                            </span>
                            <span className="rounded-lg bg-orange-100 px-3 py-1 text-orange-700">
                              Delivery: {item.deliveryStatus || "-"}
                            </span>
                            {item.followUpType && (
                              <span className="rounded-lg bg-purple-100 px-3 py-1 text-purple-700">
                                {item.followUpType}
                              </span>
                            )}
                          </div>
                          {String(item.workStatus).toLowerCase() === "done" &&
 String(item.deliveryStatus).toLowerCase() === "pending" && (
  <button
    type="button"
    onClick={() => updateOrderDeliveryStatus(item.orderId)}
    className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700"
  >
    Mark as Delivered
  </button>
)}
                        </div>
                      ))}
                    </div>

                    
<div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
  <button
    type="button"
    onClick={() => searchCustomerByPhone(customer.phoneNumber)}
    disabled={searching}
    className="rounded-xl bg-gray-100 px-5 py-3 font-bold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
  >
    {searching ? "Loading History..." : "View Full History"}
  </button>

  <button
    type="button"
    onClick={() => openCallDialog(customer)}
    className="rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
  >
    📞 Update Call Status
  </button>
</div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* CALL RESULT MODAL */}
      {callCustomer && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 md:items-center md:p-4"
          onClick={closeCallDialog}
        >
          <div
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-2xl md:max-w-2xl md:rounded-[28px] md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-bold uppercase text-green-600">
                  Orders Follow-up
                </div>
                <h2 className="mt-1 text-2xl font-extrabold text-gray-950">
                  Record Call Result
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Save the result after speaking with the customer.
                </p>
              </div>
              <button
                type="button"
                onClick={closeCallDialog}
                disabled={savingCall}
                className="rounded-full bg-gray-100 px-4 py-2 text-lg font-bold text-gray-700 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-gray-50 p-4">
              <div className="text-xl font-extrabold text-gray-950">
                {callCustomer.customerName}
              </div>
              <div className="mt-1 text-sm text-gray-500">
                {callCustomer.village || "-"}
              </div>
              <a
                href={`tel:${callCustomer.phoneNumber}`}
                className="mt-2 inline-block font-extrabold text-green-700"
              >
                📞 {callCustomer.phoneNumber}
              </a>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              <InfoBox
                label="Eligible Items"
                value={callCustomer.eligibleItemCount}
              />
              <InfoBox label="Calls" value={callCustomer.callCount || 0} />
              <InfoBox
                label="Payment Due Bills"
                value={callCustomer.paymentDueBillCount}
              />
              <InfoBox
                label="Pending Delivery"
                value={callCustomer.pendingDeliveryCount}
              />
            </div>

            <div className="mt-6">
              <label className="mb-2 block font-extrabold text-gray-900">
                Call Result *
              </label>
              <select
                value={callResult}
                onChange={(e) => {
                  setCallResult(e.target.value as CallResultType | "");
                  setCallError("");
                }}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 font-semibold outline-none focus:border-green-500"
              >
                <option value="">Select call result</option>
                <option value="ANSWERED">Customer Answered — Needs Time</option>
                <option value="CUSTOMER_WILL_VISIT">Customer Will Visit</option>
                <option value="CUSTOMER_REQUESTED_CALLBACK">
                  Customer Requested Callback
                </option>
                <option value="NO_ANSWER">No Answer</option>
                <option value="BUSY">Busy</option>
                <option value="NOT_CONNECTED">Not Connected</option>
                <option value="SWITCHED_OFF">Switched Off</option>
                <option value="ANSWERED_BY_OTHER">Someone Else Answered</option>
                <option value="WRONG_NUMBER">Wrong Number</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {callResult && (
              <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <label className="block font-extrabold text-gray-900">
                  {requiresReminderDate ? "Reminder Date *" : "Retry Date"}
                </label>
                <p className="mt-1 text-sm text-gray-500">
                  {requiresReminderDate
                    ? "When should Sales contact this customer again?"
                    : "Optional. If you leave this empty, the backend will use its default retry date."}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setQuickFollowUpDate(1)}
                    className="rounded-xl bg-white px-4 py-2 text-sm font-bold shadow-sm"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickFollowUpDate(3)}
                    className="rounded-xl bg-white px-4 py-2 text-sm font-bold shadow-sm"
                  >
                    +3 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickFollowUpDate(5)}
                    className="rounded-xl bg-white px-4 py-2 text-sm font-bold shadow-sm"
                  >
                    +5 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickFollowUpDate(7)}
                    className="rounded-xl bg-white px-4 py-2 text-sm font-bold shadow-sm"
                  >
                    +7 Days
                  </button>
                </div>

                <input
                  type="date"
                  value={nextFollowUpDate}
                  min={getTodayInputDate()}
                  onChange={(e) => setNextFollowUpDate(e.target.value)}
                  className="mt-3 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 font-semibold outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div className="mt-5">
              <label className="mb-2 block font-extrabold text-gray-900">
                Call Note
              </label>
              <textarea
                value={callNote}
                onChange={(e) => setCallNote(e.target.value)}
                rows={3}
                placeholder="Example: Customer requested a callback after 5 days..."
                className="w-full resize-none rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-amber-500"
              />
            </div>

            {callError && (
              <div className="mt-4 rounded-xl bg-red-50 p-3 font-semibold text-red-700">
                {callError}
              </div>
            )}

            {callSuccess && (
              <div className="mt-4 rounded-xl bg-green-50 p-3 font-semibold text-green-700">
                ✓ {callSuccess}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCallDialog}
                disabled={savingCall}
                className="rounded-xl bg-gray-100 px-6 py-3 font-bold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveCallResult}
                disabled={savingCall || !callResult}
                className="rounded-xl bg-green-600 px-6 py-3 font-extrabold text-white shadow-lg hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingCall ? "Saving..." : "✓ Save Call Result"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderFollowUp;
