
import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LoginScreen from "./components/Login";
import WrappedAdminPanel from "./pages/AdminPanel";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import SalesPage from "./pages/admin/SalesPage";
import SalesStockBoxDetails from "./pages/admin/SalesStockBoxDetails";
import WorkerProfile from "./pages/admin/WorkerProfile";
import SalesDashboard from "./pages/admin/SalesDashboard";
import Products from "./pages/admin/Products";

import { isTokenExpired, logout } from "./utils/auth";
import LoanFollowUp from "./pages/admin/LoanFollowUp";
import OrderFollowUp from "./pages/admin/OrderFollowUp";
import BillData from "./pages/admin/BillData";
import BillDetails from "./pages/admin/BillDetails";
import GenerateBill from "./pages/admin/GenerateBill";
import Orders from "./pages/admin/Orders";
import OrderDetails from "./pages/admin/OrderDetails";
import SearchAddCustomer from "./pages/admin/Customers";

import SalesLoginWaiting from "./pages/SalesLoginWaiting";
import SalesLoginApprovals from "./components/SalesLoginApprovals";
import SalesAutoLogout from "./components/SalesAutoLogout";

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const role = localStorage.getItem("role");

  if (role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const App = () => {
  useEffect(() => {
    const checkToken = () => {
      const token = localStorage.getItem("token");

      if (token && isTokenExpired(token)) {
        logout();
      }
    };

    checkToken();

    const interval = setInterval(checkToken, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <SalesAutoLogout />

      <Routes>
        {/* LOGIN */}
        <Route path="/login" element={<LoginScreen />} />

        {/* ADMIN */}
        <Route path="/admin/*" element={<WrappedAdminPanel />} />

        <Route
          path="/admin/sales-login-approvals"
          element={
            <AdminRoute>
              <SalesLoginApprovals />
            </AdminRoute>
          }
        />

        {/* SALES */}
        <Route path="/sales" element={<SalesDashboard />} />

        <Route
          path="/sales/customers"
          element={<SearchAddCustomer />}
        />

        <Route path="/sales-login-waiting" element={<SalesLoginWaiting />} />

        <Route path="/sales/bill-Data" element={<BillData />} />

        <Route path="/sales/bill-details" element={<BillDetails />} />

        <Route path="/sales/generate-bill" element={<GenerateBill />} />

        <Route path="/sales/orders" element={<Orders />} />

        <Route
          path="/sales/order-details/:orderId"
          element={<OrderDetails />}
        />

        <Route path="/sales/products" element={<Products />} />

        <Route
          path="/sales/stock-box"
          element={<SalesPage mode="stockBox" />}
        />

        <Route
          path="/sales/estimation"
          element={<SalesPage mode="estimation" />}
        />

        <Route
          path="/sales/loan-followup"
          element={<LoanFollowUp />}
        />

        <Route
          path="/sales/order-followup"
          element={<OrderFollowUp />}
        />

        <Route
          path="/sales/stock-box-details/:stockBoxId"
          element={<SalesStockBoxDetails />}
        />

        {/* WORKER */}
        <Route path="/worker" element={<WorkerProfile />} />

        <Route
          path="/admin/salesStockBoxDetails/:stockBoxId"
          element={<SalesStockBoxDetails />}
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <ToastContainer />
    </Router>
  );
};

export default App;
