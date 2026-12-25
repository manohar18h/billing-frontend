
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "@/services/api";

interface StatusResponse {
  status: string;
  token?: string;
  role?: string;
  message?: string;
}

const SalesLoginWaiting: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const requestKey = location.state?.requestKey;

  const [message, setMessage] = useState(
    "Waiting for Admin approval..."
  );

  const [approvedAfterHours, setApprovedAfterHours] = useState(false);

  useEffect(() => {
    if (!requestKey) {
      navigate("/login", { replace: true });
      return;
    }

    let active = true;
    let interval: ReturnType<typeof setInterval> | undefined;

    const checkStatus = async () => {
      try {
        const response = await api.get<StatusResponse>(
          "/auth/sales-login-status",
          {
            params: { requestKey },
          }
        );

        if (!active) return;

        const data = response.data;

        if (data.status === "SUCCESS" && data.token) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("role", "SALES");

          setMessage("Approved! Opening Sales Dashboard...");

          if (interval) clearInterval(interval);

          navigate("/sales", { replace: true });
          return;
        }

        if (data.status === "APPROVED_AFTER_HOURS") {
          if (interval) clearInterval(interval);

          setApprovedAfterHours(true);
          setMessage(
            data.message ||
            "Your login is approved. Please submit a fresh login request tomorrow after 9 AM."
          );
          return;
        }

        if (
          data.status === "REJECTED" ||
          data.status === "EXPIRED" ||
          data.status === "REVOKED"
        ) {
          if (interval) clearInterval(interval);

          setMessage(
            data.message || "Login request was not approved."
          );
          return;
        }

        setMessage(
          data.message || "Waiting for Admin approval..."
        );

      } catch (error: any) {
        if (!active) return;

        if (error?.response?.status === 404) {
          if (interval) clearInterval(interval);

          setMessage(
            "Login request not found. Please log in again."
          );
        } else {
          setMessage(
            error?.response?.data?.message ||
            "Unable to check approval. Retrying..."
          );
        }
      }
    };

    checkStatus();

    interval = setInterval(checkStatus, 3000);

    return () => {
      active = false;
      if (interval) clearInterval(interval);
    };
  }, [requestKey, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">

        <div className="mb-5 text-5xl">
          {approvedAfterHours ? "✅" : "🔐"}
        </div>

        <h2 className="text-2xl font-bold text-slate-900">
          Sales Login Approval
        </h2>

        <p className="mt-4 text-slate-600">
          {message}
        </p>

        <p className="mt-5 text-sm text-slate-500">
          {approvedAfterHours
            ? "Your approval is valid until midnight today. A fresh login request is required tomorrow."
            : "Your Sales Dashboard will open automatically after Admin approval during working hours."
          }
        </p>

        <button
          onClick={() => navigate("/login", { replace: true })}
          className="mt-7 rounded-lg bg-red-600 px-6 py-2 text-white"
        >
          Back to Login
        </button>

      </div>
    </div>
  );
};

export default SalesLoginWaiting;
