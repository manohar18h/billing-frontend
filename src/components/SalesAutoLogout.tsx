import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SalesAutoLogout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkSalesLogout = () => {
      const role = localStorage.getItem("role");

      if (role !== "SALES") return;

      const now = new Date();
      const cutoff = new Date();

      cutoff.setHours(20, 0, 0, 0);

      if (now >= cutoff) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
      }
    };

    checkSalesLogout();

    const interval = window.setInterval(
      checkSalesLogout,
      10_000
    );

    return () => window.clearInterval(interval);
  }, [navigate]);

  return null;
};

export default SalesAutoLogout;