
import React, { useCallback, useEffect, useState } from "react";
import api from "@/services/api";

interface PendingRequest {
  id: number;
  username: string;
  requestedAt: string;
  ipAddress: string;
  deviceInfo: string;
}

interface ApprovedRequest extends PendingRequest {
  approvedAt: string;
  approvedBy: string;
}

type Tab = "PENDING" | "APPROVED";

const SalesLoginApprovals: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>("PENDING");
  const [pending, setPending] = useState<PendingRequest[]>([]);
  const [approved, setApproved] = useState<ApprovedRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token") || "";

  const fetchData = useCallback(async () => {
    if (!token) return;

    try {
      setError("");

      const [pendingRes, approvedRes] = await Promise.all([
        api.get<PendingRequest[]>(
          "/admin/sales-login-approvals/pending",
          { headers: { Authorization: `Bearer ${token}` } }
        ),
        api.get<ApprovedRequest[]>(
          "/admin/sales-login-approvals/approved",
          { headers: { Authorization: `Bearer ${token}` } }
        ),
      ]);

      setPending(Array.isArray(pendingRes.data) ? pendingRes.data : []);
      setApproved(Array.isArray(approvedRes.data) ? approvedRes.data : []);
    } catch (err) {
      console.error("Sales approval fetch failed:", err);
      setError("Unable to load sales login requests.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();

    const interval = window.setInterval(fetchData, 10000);

    return () => window.clearInterval(interval);
  }, [fetchData]);

  const handleAction = async (
    id: number,
    action: "approve" | "reject"
  ) => {
    const confirmed = window.confirm(
      action === "approve"
        ? "Approve this sales login request?"
        : "Reject this sales login request?"
    );

    if (!confirmed) return;

    try {
      setActionId(id);
      setError("");

      await api.put(
        `/admin/sales-login-approvals/${id}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchData();
    } catch (err: any) {
      console.error("Sales login action failed:", err);

      setError(
        err.response?.data?.message ||
        `Unable to ${action} this request.`
      );

      await fetchData();
    } finally {
      setActionId(null);
    }
  };

  const formatDate = (value: string) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const rows = activeTab === "PENDING" ? pending : approved;

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Sales Login Approvals
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Today's sales login requests · Refreshes every 10 seconds
          </p>
        </div>

        <button
          onClick={fetchData}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ↻ Refresh
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-b border-gray-100 pb-3">
        <button
          onClick={() => setActiveTab("PENDING")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === "PENDING"
              ? "bg-amber-100 text-amber-800"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          Pending ({pending.length})
        </button>

        <button
          onClick={() => setActiveTab("APPROVED")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === "APPROVED"
              ? "bg-emerald-100 text-emerald-800"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          Approved ({approved.length})
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-sm text-gray-500">
          Loading sales login requests...
        </div>
      ) : rows.length === 0 ? (
        <div className="py-10 text-center">
          <div className="text-sm font-semibold text-gray-700">
            {activeTab === "PENDING"
              ? "No pending login requests"
              : "No approvals today"}
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Today's records will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-500">
                <th className="px-3 py-3">Username</th>
                <th className="px-3 py-3">Requested At</th>
                <th className="px-3 py-3">IP Address</th>
                <th className="px-3 py-3">Device</th>

                {activeTab === "APPROVED" ? (
                  <>
                    <th className="px-3 py-3">Approved At</th>
                    <th className="px-3 py-3">Approved By</th>
                  </>
                ) : (
                  <th className="px-3 py-3 text-right">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {rows.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="px-3 py-3 font-semibold text-gray-900">
                    {item.username}
                  </td>

                  <td className="px-3 py-3 text-gray-600">
                    {formatDate(item.requestedAt)}
                  </td>

                  <td className="px-3 py-3 text-gray-600">
                    {item.ipAddress}
                  </td>

                  <td className="max-w-[220px] truncate px-3 py-3 text-gray-600">
                    {item.deviceInfo}
                  </td>

                  {activeTab === "APPROVED" ? (
                    <>
                      <td className="px-3 py-3 text-gray-600">
                        {formatDate((item as ApprovedRequest).approvedAt)}
                      </td>

                      <td className="px-3 py-3 font-medium text-emerald-700">
                        {(item as ApprovedRequest).approvedBy}
                      </td>
                    </>
                  ) : (
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          disabled={actionId === item.id}
                          onClick={() => handleAction(item.id, "approve")}
                          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {actionId === item.id ? "Please wait..." : "Approve"}
                        </button>

                        <button
                          disabled={actionId === item.id}
                          onClick={() => handleAction(item.id, "reject")}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default SalesLoginApprovals;
