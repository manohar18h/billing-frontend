
import React, { useState, useRef, useEffect } from "react";
import {
  TextField,
  Button,
  InputAdornment,
  Paper,
  Typography,
  Table,
  TableRow,
  TableCell,
  TableBody,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Autocomplete,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { IconButton } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Order } from "@/models/Order";
import api from "@/services/api";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Box } from "@mui/system";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import CloseIcon from "@mui/icons-material/Close";

type BarcodeProduct = {
  metal: string;
  itemName: string;

  catalogue?: string | null;
  design?: string | null;
  size?: number | string | null;

  metal_weight?: number | null;
  wastage?: number | null;
  making_charges?: number | null;

  stone_weight?: number | null;
  stone_amount?: number | null;

  wax_weight?: number | null;
  wax_amount?: number | null;

  diamond_weight?: number | null;
  diamond_amount?: number | null;

  bits_weight?: number | null;
  bits_amount?: number | null;

  enamel_weight?: number | null;
  enamel_amount?: number | null;

  pearls_weight?: number | null;
  pearls_amount?: number | null;

  other_weight?: number | null;
  other_amount?: number | null;

  stockBox?: string | null;
  itemCode?: string | null;
  gross_weight?: number | null;
  barcodeValue?: string | null;
};

type AppWorker = {
  workerId: number;
  fullName: string;
};

const Orders: React.FC = () => {
 
  const bottomOrderRef = useRef<HTMLDivElement | null>(null);

  const handleClearExchange = () => {
    setExchange({
      exchange_metal: "",
      exchange_metal_name: "",
      exchange_metal_gross_weight: 0,
      exchange_metal_weight: 0,
      exchange_purity_weight: 0,
      exchange_metal_price: 0,
      exchange_item_amount: 0,
    });
    setExchangeErrors({});
    setIsPrefilled(false);
  };

  const handleClearOrder = () => {
    setOrder({
      metal: "",
      metalPrice: 0.0,
      itemName: "",
      catalogue: "",
      design: "",
      size: "",
      metal_weight: 0.0,
      wastage: 0.0,
      making_charges: 0.0,
      stone_weight: 0.0,
      stone_amount: 0.0,
      wax_weight: 0.0,
      wax_amount: 0.0,
      diamond_weight: 0.0,
      diamond_amount: 0.0,
      bits_weight: 0.0,
      bits_amount: 0.0,
      enamel_weight: 0.0,
      enamel_amount: 0.0,
      pearls_weight: 0.0,
      pearls_amount: 0.0,
      other_weight: 0.0,
      other_amount: 0.0,
      stockBox: "",
      itemCode: "",
      gross_weight: 0.0,
      discount: 0.0,
      deliveryStatus: "",
      workStatus: "",
      barcodeValue: "",
      total_item_amount: 0,
      deliveryDate: "",
    });
    setOrderErrors({});
    setIsPrefilled(false);
    setIsEditing(false);
    setEditingOrderId(null);
    setIsPrefilled(false);
    setMetalPriceAdjustment(0);
  };

  const [isEditing, setIsEditing] = useState(false);
  const [isBillEditing, setIsBillEditing] = useState(false);

  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [editingExchangeId, setEditingExchangeId] = useState<number | null>(
    null,
  );

  const [order, setOrder] = useState({
    metal: "",
    metalPrice: 0.0,
    itemName: "",
    catalogue: "",
    design: "",
    size: "",
    metal_weight: 0.0,
    wastage: 0.0,
    making_charges: 0.0,
    stone_weight: 0.0,
    stone_amount: 0.0,
    wax_weight: 0.0,
    wax_amount: 0.0,
    diamond_weight: 0.0,
    diamond_amount: 0.0,
    bits_weight: 0.0,
    bits_amount: 0.0,
    enamel_weight: 0.0,
    enamel_amount: 0.0,
    pearls_weight: 0.0,
    pearls_amount: 0.0,
    other_weight: 0.0,
    other_amount: 0.0,
    stockBox: "",
    itemCode: "",
    gross_weight: 0.0,
    discount: 0.0,
    deliveryStatus: "",
    workStatus: "",
    total_item_amount: 0,
    deliveryDate: "",
    barcodeValue: "",
  });

  const [metalPriceAdjustment, setMetalPriceAdjustment] = useState(0);

  const [orderErrors, setOrderErrors] = useState<{ [key: string]: string }>({});
  const [exchangeErrors, setExchangeErrors] = useState<{
    [key: string]: string;
  }>({});

  const [searchQuery, setSearchQuery] = useState("");
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
const [cameraError, setCameraError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const routePrefix = location.pathname.startsWith("/sales")
  ? "/sales"
  : "/admin";
  const showOrdersList = location.state?.showOrdersList || false;
  const fromCustomer = location.state?.fromCustomer || false;
  const fromCustomerDetails = location.state?.fromCustomerDetails || false;
  const from = location.state?.from || localStorage.getItem("from");
  const [isPrefilled, setIsPrefilled] = useState(false);
  const isFromBillEdit =
    location.state?.fromBillEdit ||
    localStorage.getItem("checkEditBill") === "YesEdit" ||
    localStorage.getItem("editBillFromBillDetails") === "editBill";
  const customerId =
    location.state?.customerId ||
    localStorage.getItem("CusDetailsCustomerId") ||
    localStorage.getItem("customerId");

  const fromBillDetails = location.state?.fromBillDetails || false;
  const numericOrderId = location.state?.orderId || null; // read from state

  console.log("📦 Received numericOrderId from navigation:", numericOrderId);

  const token = localStorage.getItem("token");

// Fetch metal rates for both ADMIN and SALES users
useEffect(() => {
  const fetchMetalRates = async () => {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      console.error("Metal rates: JWT token not found");
      return;
    }

    try {
     const response = await api.get<{
  gold24Rate: number;
  gold22Rate: number;
  silver999Rate: number;
  silver995Rate: number;
}>("/admin/getRates", {
  headers: {
    Authorization: `Bearer ${currentToken}`,
  },
});

const {
  gold24Rate,
  gold22Rate,
  silver999Rate,
  silver995Rate,
} = response.data;

      // Save rates in the current user's browser
      localStorage.setItem("Gold24Price", String(gold24Rate ?? 0));
      localStorage.setItem("Gold22Price", String(gold22Rate ?? 0));
      localStorage.setItem("Silver999Price", String(silver999Rate ?? 0));
      localStorage.setItem("Silver995Price", String(silver995Rate ?? 0));

      // Update price if a metal is already selected
      setOrder((prev) => {
        let price = 0;

        switch (prev.metal) {
          case "24 Gold":
            price = Number(gold24Rate) || 0;
            break;
          case "22 Gold":
            price = Number(gold22Rate) || 0;
            break;
          case "999 Silver":
            price = Number(silver999Rate) || 0;
            break;
          case "995 Silver":
            price = Number(silver995Rate) || 0;
            break;
        }

        return {
          ...prev,
          metalPrice: isPlatedMetal(prev.metal) ? 0 : price,
        };
      });

      console.log("Sales metal rates loaded:", response.data);
    } catch (error: any) {
      console.error(
        "Failed to fetch metal rates:",
        error.response?.data || error
      );
    }
  };

  fetchMetalRates();
}, []);


  const [itemOptions, setItemOptions] = useState<string[]>([]);
  const [itemInputValue, setItemInputValue] = useState("");
  const [itemDropdownOpen, setItemDropdownOpen] = useState(false);

  const [exchange, setExchange] = useState({
    exchange_metal: "",
    exchange_metal_name: "",
    exchange_metal_gross_weight: 0,
    exchange_metal_weight: 0,
    exchange_purity_weight: 0,
    exchange_metal_price: 0,
    exchange_item_amount: 0,
  });

  const [workerList, setWorkerList] = useState<AppWorker[]>([]);

  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [exchangeList, setExchangeList] = useState<any[]>([]);
  const [showExchangeForm, setShowExchangeForm] = useState(false);
  const exchangeFormRef = useRef<HTMLDivElement | null>(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState<number | "">("");
  const [workerPayAmount, setWorkerPayAmount] = useState("");
  const [workerPayWastage, setWorkerPayWastage] = useState("");
  const [editBillDetails, setEditBillDetails] = useState<string | null>(null);

  const [assignOrderId, setAssignOrderId] = useState<number | null>(null);
  const billNumber =
    location.state?.billNumber || localStorage.getItem("billNumber");


   const isPlatedMetal = (
  metal?: string | null,
): boolean => {
  const normalized =
    metal?.trim().toLowerCase();

  return (
    normalized === "gold plated" ||
    normalized === "silver plated"
  );
};

  useEffect(() => {
    if (!isFromBillEdit) {
      localStorage.removeItem("checkEditBill");
    }

    api
      .get<AppWorker[]>(`/admin/getAllWorkers`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setWorkerList(res.data);
      })
      .catch((err) => console.error("Failed to fetch workers:", err));
  }, []);

  useEffect(() => {
    const savedState = sessionStorage.getItem("ordersState");

    if (fromCustomerDetails || fromCustomer) {
      // Clear state when coming from CustomerDetails or Customers
      setOrdersList([]);
      setExchangeList([]);
      sessionStorage.removeItem("ordersState");
    } else if (showOrdersList && savedState) {
      localStorage.removeItem("AllowEdit");
      localStorage.removeItem("AllowExEdit");
      const { ordersList, exchangeList } = JSON.parse(savedState);
      setOrdersList(ordersList || []);
      setExchangeList(exchangeList || []);
    } else if (!showOrdersList && savedState) {
      const { ordersList, exchangeList } = JSON.parse(savedState);
      setOrdersList(ordersList || []);
      setExchangeList(exchangeList || []);
    }
  }, [location.key]);

  useEffect(() => {
    if (fromBillDetails && numericOrderId) {
      localStorage.removeItem("AllowEdit");
      localStorage.removeItem("AllowExEdit");
      fetchOrderDetails();
    }
  }, [location.key]);

  const fetchOrderDetails = async (): Promise<void> => {
    try {
      if (!numericOrderId) return;

      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const response = await api.get<Order>(
        `/admin/getOrderByOrdId/${numericOrderId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = response.data;

      setEditBillDetails(localStorage.getItem("editBillFromBillDetails"));

      setOrdersList([data]);
      setExchangeList(data.oldItems ?? []);
    } catch (err) {
      if (err instanceof Error) {
        console.error("Error fetching order:", err.message);
      } else {
        console.error("Unexpected error:", err);
      }
    }
  };

  const validateOrderBeforeSubmit = (): boolean => {
  const errors: { [key: string]: string } = {};
  const plated = isPlatedMetal(order.metal);

  if (!order.metal) {
    errors.metal = "Metal is required";
  }

  if (!order.itemName.trim()) {
    errors.itemName = "Item name is required";
  }

  if (plated) {
    if (Number(order.making_charges) <= 0) {
      errors.making_charges =
        "Total item price must be greater than 0";
    }
  } else {
    if (Number(order.metalPrice) <= 0) {
      errors.metalPrice =
        "Metal price must be greater than 0";
    }

    if (Number(order.metal_weight) <= 0) {
      errors.metal_weight =
        "Metal weight must be greater than 0";
    }
  }

  setOrderErrors(errors);

  return Object.keys(errors).length === 0;
};

  const handleOrderSubmit = async () => {
    console.log("customerid  in order  :  " + customerId);
    console.log("Token id: " + token);
    console.log("Request Body:", JSON.stringify(order, null, 2));

    try {
   const plated = isPlatedMetal(order.metal);

const recalculatedOrder = {
  ...order,

  metalPrice: plated
    ? null
    : Number(order.metalPrice || 0),

  catalogue: plated
    ? null
    : order.catalogue,

  design: plated
    ? null
    : order.design,

  size: plated
    ? null
    : order.size,

  metal_weight: plated
    ? null
    : Number(order.metal_weight || 0),

  wastage: plated
    ? null
    : Number(order.wastage || 0),

  stone_weight: plated
    ? null
    : Number(order.stone_weight || 0),

  stone_amount: plated
    ? null
    : Number(order.stone_amount || 0),

  wax_weight: plated
    ? null
    : Number(order.wax_weight || 0),

  wax_amount: plated
    ? null
    : Number(order.wax_amount || 0),

  diamond_weight: plated
    ? null
    : Number(order.diamond_weight || 0),

  diamond_amount: plated
    ? null
    : Number(order.diamond_amount || 0),

  bits_weight: plated
    ? null
    : Number(order.bits_weight || 0),

  bits_amount: plated
    ? null
    : Number(order.bits_amount || 0),

  enamel_weight: plated
    ? null
    : Number(order.enamel_weight || 0),

  enamel_amount: plated
    ? null
    : Number(order.enamel_amount || 0),

  pearls_weight: plated
    ? null
    : Number(order.pearls_weight || 0),

  pearls_amount: plated
    ? null
    : Number(order.pearls_amount || 0),

  other_weight: plated
    ? null
    : Number(order.other_weight || 0),

  other_amount: plated
    ? null
    : Number(order.other_amount || 0),

  gross_weight: plated
    ? null
    : Number(order.gross_weight || 0),

  total_item_amount: plated
    ? Math.round(
        Number(order.making_charges || 0),
      )
    : calculateTotals(
        order,
        order.metalPrice,
      ).total_item_amount,
};

      const response = await api.post(
        `/admin/addOrder/${customerId}`,
        recalculatedOrder,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const updatedOrders = [...ordersList, response.data];

      setOrdersList([...ordersList, response.data]);
      markBillAsChanged();
      setOrderErrors({});

      handleClearOrder();

      localStorage.setItem("AllowEdit", "AllowEdit");

      const editBill = localStorage.getItem("editBillFromBillDetails");

      sessionStorage.setItem(
        "ordersState",
        JSON.stringify({
          ordersList: updatedOrders,
          exchangeList,
        }),
      );
    } catch (error: any) {
  const message =
    error.response?.data?.message ||
    error.response?.data?.error ||
    "Failed to submit order";

  alert(message);

  console.error(
    "Order submission failed:",
    error.response?.data || error,
  );
}
  };
  useEffect(() => {
    if (ordersList.length > 0) {
      bottomOrderRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [ordersList]);
  const handleExchangeSubmit = async () => {
    try {
      const orderId = ordersList[ordersList.length - 1]?.orderId;

      if (!orderId) return alert("Submit order first");

      localStorage.setItem("exchangeOrderId", orderId.toString());

      console.log("requestBody :", exchange);
      console.log("orderId :", orderId);
      console.log("token :", token);

      const response = await api.post(
        `/admin/addOldExItem/${orderId}`,
        exchange,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const newExchangeList = [...exchangeList, response.data];
      setExchangeList(newExchangeList);
      markBillAsChanged();

      handleClearExchange();

      setShowExchangeForm(false);

      localStorage.setItem("AllowExEdit", "AllowExEdit");

      sessionStorage.setItem(
        "ordersState",
        JSON.stringify({
          ordersList,
          exchangeList: newExchangeList,
        }),
      );

      setExchangeErrors({});
    } catch (error: any) {
      if (error.response && error.response.data) {
        setExchangeErrors(error.response.data);
      } else {
        alert("Failed to submit exchange");
        console.error("Exchange error:", error);
      }
    }
  };

  const handleViewMore = (orderId: number) => {
    sessionStorage.removeItem("ordersState");
    // Save current state
    sessionStorage.setItem(
      "ordersState",
      JSON.stringify({ ordersList, exchangeList }),
    );

    navigate(`${routePrefix}/order-details/${orderId}`, {
      replace: true,
      state: {
        customerId,
        from: "orders",
      },
    });
  };

  const thickTextFieldProps = {
    variant: "outlined" as const,
    fullWidth: true,
    slotProps: {
      input: { style: { fontWeight: "500" } },
      notchedOutline: {
        style: { borderWidth: "2px", borderColor: "#8847FF" },
      },
      label: { style: { fontWeight: "bold", color: "#333" } },
    },
  };

  const handleBackClick = () => {
    if (from === "customerDetails") {
      navigate(`${routePrefix}/bill-Data`, {
        state: { customerId: location.state?.customerId }, // optionally pass back
        replace: true,
      });
    } else if (from === "customer") {
     navigate(`${routePrefix}/customers`, { replace: true });
    } else {
     navigate(routePrefix); // fallback
    }
  };

const getMetalTypeForItemApi = (metal: string) => {
  if (metal === "24 Gold" || metal === "22 Gold") {
    return "Gold";
  }

  if (metal === "999 Silver" || metal === "995 Silver") {
    return "Silver";
  }

  if (metal === "Gold Plated") {
    return "Gold Plated";
  }

  if (metal === "Silver Plated") {
    return "Silver Plated";
  }

  return "";
};

useEffect(() => {
  const metalType = getMetalTypeForItemApi(order.metal);

  if (!metalType) {
    setItemOptions([]);
    setItemDropdownOpen(false);
    return;
  }

 api
  .get<{ itemName: string }[]>(
  `/admin/item-names/${encodeURIComponent(metalType)}`,{
    headers: { Authorization: `Bearer ${token}` },
  })
  .then((res) => {
    const names = res.data
      .map((item) => item.itemName)
      .filter((name): name is string => Boolean(name));

    setItemOptions(names);
  })
  .catch((err) => {
    console.error("Failed to fetch item names:", err);
    setItemOptions([]);
    setItemDropdownOpen(false);
  });
}, [order.metal, token]);

const saveNewItemNameIfNeeded = async () => {
  const metalType = getMetalTypeForItemApi(order.metal);
  const itemName = order.itemName.trim();

  if (!metalType || !itemName) return;

  const alreadyExists = itemOptions.some(
    (item) => item.toLowerCase() === itemName.toLowerCase(),
  );

  if (alreadyExists) return;

  await api.post(
    "/admin/item-names",
    {
      metalType,
      itemName,
    },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  setItemOptions((prev) => [...prev, itemName].sort());
};

  const [orderOpen, setOrderOpen] = useState(false);
  const [slectOrderId, setSlectOrderId] = useState<number | null>(null);

  const [oldItemOpen, setOldItemOpen] = useState(false);
  const [slectOldItemId, setSlectOldItemId] = useState<number | null>(null);

  const handleClickOrderOpen = (id: number) => {
    setSlectOrderId(id);
    setOrderOpen(true);
  };

  const handleClickOldItemOpen = (id: number) => {
    setSlectOldItemId(id);
    setOldItemOpen(true);
  };

  const handleOrderClose = () => {
    setOrderOpen(false);
    setSlectOrderId(null);
  };

  const handleOldItemClose = () => {
    setOldItemOpen(false);
    setSlectOldItemId(null);
  };

const calculateTotals = (
  data: typeof order,
  overrideMetalPrice?: number,
) => {
  /*
   * For plated products, making_charges stores
   * the complete selling price.
   */
  if (isPlatedMetal(data.metal)) {
    const platedItemPrice =
      Number(data.making_charges || 0);

    return {
      total_item_amount:
        Math.round(platedItemPrice),
    };
  }

  const metalPrice =
    overrideMetalPrice !== undefined
      ? Number(overrideMetalPrice)
      : Number(data.metalPrice || 0);

  const metalWeight =
    Number(data.metal_weight || 0);

  const wastage =
    Number(data.wastage || 0);

  const makingCharges =
    Number(data.making_charges || 0);

  const wastageWeight =
    (wastage / 100) * metalWeight;

  const additionalAmounts =
    Number(data.stone_amount || 0) +
    Number(data.wax_amount || 0) +
    Number(data.diamond_amount || 0) +
    Number(data.bits_amount || 0) +
    Number(data.enamel_amount || 0) +
    Number(data.pearls_amount || 0) +
    Number(data.other_amount || 0);

  const totalItemAmount =
    (
      (metalWeight + wastageWeight)
      * metalPrice
    ) / 10
    + makingCharges
    + additionalAmounts;

  return {
    total_item_amount:
      Math.round(totalItemAmount),
  };
};

const getUpdatedMetalPrice = (
  metal: string,
  itemName: string,
  adjustment = 0
) => {
  let price = 0;

  if (metal === "24 Gold") {
    price = Number(localStorage.getItem("Gold24Price")) || 0;
  } else if (metal === "22 Gold") {
    price = Number(localStorage.getItem("Gold22Price")) || 0;
  } else if (metal === "999 Silver") {
    price = Number(localStorage.getItem("Silver999Price")) || 0;
  } else if (metal === "995 Silver") {
    price = Number(localStorage.getItem("Silver995Price")) || 0;
  }

  return metal === "24 Gold" ? price + adjustment : price;
};

  const handleOrderDelete = async () => {
    console.log("selectedId  :" + slectOrderId);
    if (slectOrderId === null) return;

    try {
      const response = await api.delete(`/admin/deleteOrder/${slectOrderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 200) {
        const message = response.data; // The backend message
        console.log("Server message:", message);

        if (message === "Yes, It's Deleted") {
          // Remove deleted item from the state
          const updatedOrders = ordersList.filter(
            (item) => item.orderId !== slectOrderId,
          );

          setOrdersList(updatedOrders);
          markBillAsChanged();

          sessionStorage.setItem(
            "ordersState",
            JSON.stringify({
              ordersList: updatedOrders,
              exchangeList,
            }),
          );
        }

        // Show message on the screen
        alert(message);
      }
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Error deleting order. Please try again.");
    } finally {
      handleOrderClose();
    }
  };

  const handleOldDelete = async () => {
    console.log("selectedId  :" + slectOldItemId);
    if (slectOldItemId === null) return;

    try {
      const response = await api.delete(
        `/admin/deleteOldExItem/${slectOldItemId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.status === 200) {
        console.log(response.data); // "Yes Its Deleted"
        const updatedExchangeList = exchangeList.filter(
          (item) => item.oldItemId !== slectOldItemId,
        );

        setExchangeList(updatedExchangeList);
        markBillAsChanged();

        sessionStorage.setItem(
          "ordersState",
          JSON.stringify({
            ordersList,
            exchangeList: updatedExchangeList,
          }),
        );
      }
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      handleOldItemClose();
    }
  };
  const markBillAsChanged = () => {
    if (isFromBillEdit) {
      setIsBillEditing(true);
      localStorage.setItem("checkEditBill", "YesEdit");
      localStorage.setItem("billNumber", billNumber || "");
      localStorage.setItem("editBillFromBillDetails", "editBill");
    }
  };

  const handleBillGenerate = () => {
    sessionStorage.removeItem("ordersState");

    sessionStorage.setItem(
      "ordersState",
      JSON.stringify({ ordersList, exchangeList, customerId }),
    );

    const finalBillNumber =
      location.state?.billNumber || localStorage.getItem("billNumber") || "";

    const shouldUpdateExistingBill =
      isFromBillEdit && finalBillNumber.trim() !== "";

    if (shouldUpdateExistingBill) {
      localStorage.setItem("checkEditBill", "YesEdit");
      localStorage.setItem("billNumber", finalBillNumber);
    } else {
      localStorage.setItem("checkEditBill", "NoEdit");
      localStorage.removeItem("billNumber");
    }

   navigate(`${routePrefix}/generate-bill`, {
      state: {
        fromBillEdit: isFromBillEdit,
        fromBillDetails: location.state?.fromBillDetails || false,
        selectedOrders: ordersList.map((order) => order.orderId),
        billNumber: finalBillNumber,
      },
    });
  };

  const handleUpdateExchange = async () => {
    localStorage.removeItem("newExchangeAmount");
    if (!editingExchangeId) return;

    const orderId = ordersList[ordersList.length - 1]?.orderId;

    try {
      await api.put(
        `/admin/updateExchangeOrder/${editingExchangeId}`,
        exchange,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      // Update table in UI without reload
      const updatedExchange = exchangeList.map((o) =>
        o.oldItemId === editingExchangeId ? { ...o, ...exchange } : o,
      );

      setExchangeList(updatedExchange);

      const updatedOrders = ordersList.map((order) =>
        order.orderId === orderId ? { ...order } : order,
      );

      setOrdersList(updatedOrders);

      sessionStorage.setItem(
        "ordersState",
        JSON.stringify({
          ordersList: updatedOrders,
          exchangeList: updatedExchange,
        }),
      );

      setShowExchangeForm(false);
      setIsEditing(false);
      setIsBillEditing(true);
      setEditingExchangeId(null);
      markBillAsChanged();
      handleClearExchange();
      alert("Exchange Data updated successfully");
    } catch (error: any) {
      if (error.response?.data) {
        setExchangeErrors(error.response.data);
      } else {
        alert("Failed to update exchange");
      }
    }
  };

const handleUpdateOrder = async () => {
  if (!editingOrderId) return;

  try {
    const plated = isPlatedMetal(order.metal);

    const recalculatedOrder = {
      ...order,

      metalPrice: plated
        ? null
        : Number(order.metalPrice || 0),

      catalogue: plated
        ? null
        : order.catalogue,

      design: plated
        ? null
        : order.design,

      size: plated
        ? null
        : order.size,

      metal_weight: plated
        ? null
        : Number(order.metal_weight || 0),

      wastage: plated
        ? null
        : Number(order.wastage || 0),

      stone_weight: plated
        ? null
        : Number(order.stone_weight || 0),

      stone_amount: plated
        ? null
        : Number(order.stone_amount || 0),

      wax_weight: plated
        ? null
        : Number(order.wax_weight || 0),

      wax_amount: plated
        ? null
        : Number(order.wax_amount || 0),

      diamond_weight: plated
        ? null
        : Number(order.diamond_weight || 0),

      diamond_amount: plated
        ? null
        : Number(order.diamond_amount || 0),

      bits_weight: plated
        ? null
        : Number(order.bits_weight || 0),

      bits_amount: plated
        ? null
        : Number(order.bits_amount || 0),

      enamel_weight: plated
        ? null
        : Number(order.enamel_weight || 0),

      enamel_amount: plated
        ? null
        : Number(order.enamel_amount || 0),

      pearls_weight: plated
        ? null
        : Number(order.pearls_weight || 0),

      pearls_amount: plated
        ? null
        : Number(order.pearls_amount || 0),

      other_weight: plated
        ? null
        : Number(order.other_weight || 0),

      other_amount: plated
        ? null
        : Number(order.other_amount || 0),

      gross_weight: plated
        ? null
        : Number(order.gross_weight || 0),

      total_item_amount: plated
        ? Math.round(Number(order.making_charges || 0))
        : calculateTotals(
            order,
            Number(order.metalPrice || 0),
          ).total_item_amount,
    };
const response = await api.put<any>(
  `/admin/updateOrder/${editingOrderId}`,
  recalculatedOrder,
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  },
);

const updatedOrderFromBackend = response.data;

const updatedOrders = ordersList.map((o) =>
  o.orderId === editingOrderId
    ? updatedOrderFromBackend
    : o,
);

    setOrdersList(updatedOrders);

    sessionStorage.setItem(
      "ordersState",
      JSON.stringify({
        ordersList: updatedOrders,
        exchangeList,
      }),
    );

    handleClearOrder();
    setIsEditing(false);
    setIsBillEditing(true);
    setEditingOrderId(null);
    markBillAsChanged();

    alert(
      "Order updated successfully. Please generate the updated bill.",
    );
  } catch (error: any) {
  const message =
    error.response?.data?.message ||
    error.response?.data?.error ||
    "Failed to submit order";

  alert(message);

  console.error(
    "Order submission failed:",
    error.response?.data || error,
  );
}
};

  const handleSearch = async () => {
   if (!searchQuery.trim()) {
      alert("Please enter barcode value");
      return;
    }

    try {
      const response = await api.get<BarcodeProduct>(
       `/admin/getByBarcode?barcodeValue=${encodeURIComponent(
  searchQuery.trim(),
)}` ,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = response.data;
      const plated = isPlatedMetal(data.metal);

    let getMetalPrice = 0;

if (!plated) {
  if (data.metal === "24 Gold") {
    getMetalPrice =
      Number(
        localStorage.getItem("Gold24Price"),
      ) || 0;
  } else if (data.metal === "22 Gold") {
    getMetalPrice =
      Number(
        localStorage.getItem("Gold22Price"),
      ) || 0;
  } else if (data.metal === "999 Silver") {
    getMetalPrice =
      Number(
        localStorage.getItem("Silver999Price"),
      ) || 0;
  } else if (data.metal === "995 Silver") {
    getMetalPrice =
      Number(
        localStorage.getItem("Silver995Price"),
      ) || 0;
  }
}

   setOrder((prev) => {
  const scannedPrice =
    Number(data.making_charges || 0);

  const updatedOrder = {
    ...prev,

    metal: isEditing
      ? prev.metal
      : (data.metal ?? ""),

    metalPrice: isEditing
      ? prev.metalPrice
      : plated
        ? 0
        : getMetalPrice,

    itemName: isEditing
      ? prev.itemName
      : (data.itemName ?? ""),

    catalogue: plated
      ? ""
      : (data.catalogue ?? ""),

    design: plated
      ? ""
      : (data.design ?? ""),

    size: plated
      ? ""
      : String(data.size ?? ""),

    metal_weight: plated
      ? 0
      : Number(data.metal_weight || 0),

    wastage: plated
      ? 0
      : Number(data.wastage || 0),

    /*
     * Keep the scanned plated-item price here
     * so it can be sent to the backend.
     */
    making_charges: scannedPrice,

    stone_weight: plated
      ? 0
      : Number(data.stone_weight || 0),

    stone_amount: plated
      ? 0
      : Number(data.stone_amount || 0),

    wax_weight: plated
      ? 0
      : Number(data.wax_weight || 0),

    wax_amount: plated
      ? 0
      : Number(data.wax_amount || 0),

    diamond_weight: plated
      ? 0
      : Number(data.diamond_weight || 0),

    diamond_amount: plated
      ? 0
      : Number(data.diamond_amount || 0),

    bits_weight: plated
      ? 0
      : Number(data.bits_weight || 0),

    bits_amount: plated
      ? 0
      : Number(data.bits_amount || 0),

    enamel_weight: plated
      ? 0
      : Number(data.enamel_weight || 0),

    enamel_amount: plated
      ? 0
      : Number(data.enamel_amount || 0),

    pearls_weight: plated
      ? 0
      : Number(data.pearls_weight || 0),

    pearls_amount: plated
      ? 0
      : Number(data.pearls_amount || 0),

    other_weight: plated
      ? 0
      : Number(data.other_weight || 0),

    other_amount: plated
      ? 0
      : Number(data.other_amount || 0),

    gross_weight: plated
      ? 0
      : Number(data.gross_weight || 0),

    stockBox: data.stockBox ?? "",
    itemCode: data.itemCode ?? "",
    barcodeValue: data.barcodeValue ?? "",

    discount: prev.discount,
    deliveryStatus: prev.deliveryStatus,
    deliveryDate: prev.deliveryDate,
    workStatus: prev.workStatus,
  };

  const totalItemAmount = plated
    ? Math.round(scannedPrice)
    : calculateTotals(
        updatedOrder,
        isEditing
          ? Number(prev.metalPrice)
          : getMetalPrice,
      ).total_item_amount;

  return {
    ...updatedOrder,
    total_item_amount: totalItemAmount,
  };
});

      setIsPrefilled(true);
      setOrderErrors({});
    } catch (error: any) {
      console.error("Failed to fetch barcode data:", error);

      if (error.response && error.response.data && error.response.data.error) {
        const backendError = error.response.data.error;
        alert(backendError);
      } else {
        alert("Barcode not found or error occurred");
      }
    }
  };

  const isEditBillFromDetails =
    localStorage.getItem("editBillFromBillDetails") === "editBill";

  const [formData, setFormData] = useState({
    metal_weight: "",
    stone_weight: "",
    wax_weight: "",
    diamond_weight: "",
    bits_weight: "",
    enamel_weight: "",
    pearls_weight: "",
    other_weight: "",
    gross_weight: "",
  });

  const parseNumber = (val: string | number | null | undefined): number =>
    val === "" || val == null || isNaN(Number(val)) ? 0 : Number(val);

  const formatWeight = (value: number): string => {
    const rounded = Math.round(value * 1000) / 1000; // max 3 decimals
    return Number.isInteger(rounded) ? rounded.toString() : rounded.toString();
  };

 const capitalizeWords = (text: string) => {
  return text
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

  // Auto-calculate gross weight whenever dependencies change
  useEffect(() => {
    const {
      metal_weight,
      stone_weight,
      wax_weight,
      diamond_weight,
      bits_weight,
      enamel_weight,
      pearls_weight,
      other_weight,
    } = formData;

    const total =
      parseNumber(metal_weight) +
      parseNumber(stone_weight) +
      parseNumber(wax_weight) +
      parseNumber(diamond_weight) +
      parseNumber(bits_weight) +
      parseNumber(enamel_weight) +
      parseNumber(pearls_weight) +
      parseNumber(other_weight);

    setFormData((prev) => ({
      ...prev,
      gross_weight: formatWeight(total),
    }));
  }, [
    formData.metal_weight,
    formData.stone_weight,
    formData.wax_weight,
    formData.diamond_weight,
    formData.bits_weight,
    formData.enamel_weight,
    formData.pearls_weight,
    formData.other_weight,
  ]);

  const asNumber = (v: number | string | null | undefined): number =>
    v == null || v === "" ? 0 : Number(v);
  const formatMoney = (v: number | string): string => {
    const num = Number(v);

    if (isNaN(num)) return "0"; // fallback if not a valid number

    return num.toLocaleString("en-IN", {
      maximumFractionDigits: 0, // no decimals
    });
  };

  const calculateGrossWeight = (updatedOrder: typeof order) => {
    const total =
      parseNumber(updatedOrder.metal_weight) +
      parseNumber(updatedOrder.stone_weight) +
      parseNumber(updatedOrder.wax_weight) +
      parseNumber(updatedOrder.diamond_weight) +
      parseNumber(updatedOrder.bits_weight) +
      parseNumber(updatedOrder.enamel_weight) +
      parseNumber(updatedOrder.pearls_weight) +
      parseNumber(updatedOrder.other_weight);

    return Math.round(total * 1000) / 1000;
  };

useEffect(() => {
  const { total_item_amount } =
    calculateTotals(
      order,
      order.metalPrice,
    );

  setOrder((prev) => {
    if (
      prev.total_item_amount ===
      total_item_amount
    ) {
      return prev;
    }

    return {
      ...prev,
      total_item_amount,
    };
  });
}, [
  order.metal,
  order.metalPrice,
  order.metal_weight,
  order.wastage,
  order.making_charges,
  order.stone_amount,
  order.wax_amount,
  order.diamond_amount,
  order.bits_amount,
  order.enamel_amount,
  order.pearls_amount,
  order.other_amount,
  isEditing,
]);
  // 1️⃣ Set default price only when metal changes
  useEffect(() => {
    if (editingExchangeId) return;
    let price = 0;

    if (exchange.exchange_metal === "Gold") {
      price = Number(localStorage.getItem("Gold22Price") || 0) - 500;
    } else if (exchange.exchange_metal === "Silver") {
      price = Number(localStorage.getItem("Silver995Price") || 0) - 15;
    }  else if (exchange.exchange_metal === "Silver" &&  exchange.exchange_metal_name === "Mettelu") {
      price = Number(localStorage.getItem("Silver999Price") || 0) ;
    }else if (exchange.exchange_metal === "24 Gold") {
      price = Number(localStorage.getItem("Gold24Price") || 0);
    } else if (exchange.exchange_metal === "22 Gold") {
      price = Number(localStorage.getItem("Gold22Price") || 0);
    } else if (exchange.exchange_metal === "999 Silver") {
      price = Number(localStorage.getItem("Silver999Price") || 0);
    } else if (exchange.exchange_metal === "995 Silver") {
      price = Number(localStorage.getItem("Silver995Price") || 0);
    }

    // ✅ only set auto-price when metal is changed by user
    setExchange((prev) => ({
      ...prev,
      exchange_metal_price: price,
    }));
  }, [exchange.exchange_metal]);

  // 2️⃣ Recalculate amount whenever purity weight or metal price changes
  useEffect(() => {
    setExchange((prev) => ({
      ...prev,
      exchange_item_amount: Math.round(
        (prev.exchange_metal_price * prev.exchange_purity_weight) / 10,
      ),
    }));
  }, [exchange.exchange_metal_price, exchange.exchange_purity_weight]);

  const platedOrder =
  isPlatedMetal(order.metal);

  const platedHiddenFields = new Set([
  "metalPrice",
  "catalogue",
  "design",
  "size",
  "metal_weight",
  "wastage",
  "stone_weight",
  "stone_amount",
  "wax_weight",
  "wax_amount",
  "diamond_weight",
  "diamond_amount",
  "bits_weight",
  "bits_amount",
  "enamel_weight",
  "enamel_amount",
  "pearls_weight",
  "pearls_amount",
  "other_weight",
  "other_amount",
  "gross_weight",
]);


useEffect(() => {
  if (!qrScannerOpen) return;

  let stream: MediaStream | null = null;
  let animationFrameId: number;
  let stopped = false;

  const startScanner = async () => {
    try {
      setCameraError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Camera is not supported on this device/browser."
        );
        return;
      }

      const video = document.getElementById(
        "order-mobile-qr-camera"
      ) as HTMLVideoElement | null;

      if (!video) return;

      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: {
            ideal: "environment",
          },
        },
        audio: false,
      });

      video.srcObject = stream;

      await video.play();

      const BarcodeDetectorClass =
        (window as any).BarcodeDetector;

      if (!BarcodeDetectorClass) {
        setCameraError(
          "QR scanning is not supported in this browser. Please use Chrome on Android."
        );
        return;
      }

      const detector = new BarcodeDetectorClass({
        formats: ["qr_code"],
      });

      const scan = async () => {
        if (stopped) return;

        try {
          if (video.readyState >= 2) {
            const detectedCodes =
              await detector.detect(video);

            if (detectedCodes.length > 0) {
              const value =
                detectedCodes[0]?.rawValue?.trim();

              if (value) {
                setSearchQuery(value);

                stopped = true;

                stream
                  ?.getTracks()
                  .forEach((track) =>
                    track.stop()
                  );

                setQrScannerOpen(false);

                return;
              }
            }
          }
        } catch (error) {
          console.error(
            "QR detection error:",
            error
          );
        }

        animationFrameId =
          requestAnimationFrame(scan);
      };

      scan();

    } catch (error) {
      console.error(
        "Camera error:",
        error
      );

      setCameraError(
        "Unable to open camera. Please allow camera permission."
      );
    }
  };

  startScanner();

  return () => {
    stopped = true;

    if (animationFrameId) {
      cancelAnimationFrame(
        animationFrameId
      );
    }

    if (stream) {
      stream
        .getTracks()
        .forEach((track) =>
          track.stop()
        );
    }
  };
}, [qrScannerOpen]);

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          mt: 4,
          padding: 4,
          borderRadius: "24px",
          backgroundColor: "rgba(255, 255, 255, 0.75)",
          backdropFilter: "blur(12px)",
          border: "1px solid #d0b3ff",
          boxShadow: "0px 10px 30px rgba(136, 71, 255, 0.3)",
        }}
      >
        <Box
          display="flex"
          flexDirection={{ xs: "column", sm: "row" }}
          flexWrap="wrap"
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          mb={6}
          gap={2}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton color="primary" onClick={handleBackClick}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h4" fontWeight="bold" color="primary">
              Orders
            </Typography>
          </Box>
          <Box
  sx={{
    width: "100%",
    maxWidth: 600,
  }}
>
  {/* Top row: Search field + Camera */}
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: { xs: 1, sm: 2 },
      width: "100%",
    }}
  >
    <TextField
      fullWidth
      variant="outlined"
      placeholder="Search Product / Barcode..."
      value={searchQuery}
      onChange={(e) =>
        setSearchQuery(e.target.value)
      }
      sx={{
        flex: 1,
        minWidth: 0,
        backgroundColor: "#fff",
        borderRadius: "25px",

        "& .MuiOutlinedInput-root": {
          height: {
            xs: 46,
            sm: 52,
          },

          borderRadius: "25px",
        },

        "& input": {
          fontSize: {
            xs: "14px",
            sm: "16px",
          },
        },
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon
              color="action"
              sx={{
                fontSize: {
                  xs: 20,
                  sm: 24,
                },
              }}
            />
          </InputAdornment>
        ),

        endAdornment: searchQuery ? (
          <InputAdornment position="end">
            <IconButton
              size="small"
              onClick={() =>
                setSearchQuery("")
              }
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
    />

    {/* Camera */}
    <IconButton
      onClick={() =>
        setQrScannerOpen(true)
      }
      sx={{
        width: {
          xs: 46,
          sm: 52,
        },

        height: {
          xs: 46,
          sm: 52,
        },

        flexShrink: 0,

        backgroundColor: "#8847FF",
        color: "#fff",

        "&:hover": {
          backgroundColor: "#7137dc",
        },
      }}
    >
      <CameraAltIcon
        sx={{
          fontSize: {
            xs: 22,
            sm: 26,
          },
        }}
      />
    </IconButton>

    {/* Desktop Search */}
    <Button
      variant="outlined"
      onClick={handleSearch}
      sx={{
        display: {
          xs: "none",
          sm: "flex",
        },

        height: 52,
        px: 4,

        borderRadius: "12px",
        fontWeight: "bold",

        boxShadow:
          "0px 4px 10px rgba(136,71,255,0.5)",

        borderColor: "#8847FF",
        color: "#8847FF",

        flexShrink: 0,

        "&:hover": {
          backgroundColor: "#8847FF",
          color: "#fff",
        },
      }}
    >
      Search
    </Button>
  </Box>

  {/* Mobile Search button below */}
  <Button
    fullWidth
    variant="outlined"
    onClick={handleSearch}
    sx={{
      display: {
        xs: "flex",
        sm: "none",
      },

      mt: 1.5,
      height: 44,

      borderRadius: "12px",
      fontWeight: "bold",

      borderColor: "#8847FF",
      color: "#8847FF",

      boxShadow:
        "0px 4px 10px rgba(136,71,255,0.3)",

      "&:hover": {
        backgroundColor: "#8847FF",
        color: "#fff",
      },
    }}
  >
    Search
  </Button>
</Box>

          <Button
            variant="outlined"
            onClick={() => {
              setShowExchangeForm((prev) => !prev);
              setTimeout(() => {
                exchangeFormRef.current?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
            sx={{ mt: { xs: 2, sm: 0 } }}
          >
            Exchange / Returnn
          </Button>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr", // 12 columns → 1 column on xs
              sm: "repeat(2, 1fr)", // 6 columns → 2 columns on sm
              md: "repeat(3, 1fr)", // 4 columns → 3 columns on md
              lg: "repeat(4, 1fr)", // 3 columns → 4 columns on lg
            },
            gap: 3, // spacing between items (like Grid spacing={3})
          }}
        >
   {Object.entries(order)
  .filter(([key]) => {
    // Hide Discount field for Sales
    if (routePrefix === "/sales" && key === "discount") {
      return false;
    }

    if (!platedOrder) return true;

    return !platedHiddenFields.has(key);
  })
  .map(([key, value]) => (
    <Box
  key={key}
  sx={key === "metalPrice" ? { position: "relative" } : {}}
>
              {key === "metal" ? (
                <TextField
                  select
                  label="Metal"
                  value={order.metal}
          onChange={(e) => {
  const selectedMetal = e.target.value;
  const plated = isPlatedMetal(selectedMetal);

  setMetalPriceAdjustment(0);

  setOrder((prev) => ({
    ...prev,

    metal: selectedMetal,
    itemName: "",


    stockBox: "",
  itemCode: "",
  barcodeValue: "",

    metalPrice: plated
      ? 0
      : getUpdatedMetalPrice(selectedMetal, ""),



    catalogue: plated ? "" : prev.catalogue,
    design: plated ? "" : prev.design,
    size: plated ? "" : prev.size,

    metal_weight: plated ? 0 : prev.metal_weight,
    wastage: plated ? 0 : prev.wastage,

    stone_weight: plated ? 0 : prev.stone_weight,
    stone_amount: plated ? 0 : prev.stone_amount,

    wax_weight: plated ? 0 : prev.wax_weight,
    wax_amount: plated ? 0 : prev.wax_amount,

    diamond_weight: plated ? 0 : prev.diamond_weight,
    diamond_amount: plated ? 0 : prev.diamond_amount,

    bits_weight: plated ? 0 : prev.bits_weight,
    bits_amount: plated ? 0 : prev.bits_amount,

    enamel_weight: plated ? 0 : prev.enamel_weight,
    enamel_amount: plated ? 0 : prev.enamel_amount,

    pearls_weight: plated ? 0 : prev.pearls_weight,
    pearls_amount: plated ? 0 : prev.pearls_amount,

    other_weight: plated ? 0 : prev.other_weight,
    other_amount: plated ? 0 : prev.other_amount,

    gross_weight: plated ? 0 : prev.gross_weight,
    total_item_amount: 0,
  }));

  setItemInputValue("");
  setItemDropdownOpen(false);
  setOrderErrors({});
  setIsPrefilled(false);
setSearchQuery("");
}}
                  disabled={
                    isEditing || (isPrefilled && (key as string) !== "discount")
                  }
                  error={!!orderErrors.metal}
                  helperText={orderErrors.metal || ""}
                  fullWidth
                  variant="outlined"
                  InputLabelProps={{
                    style: { color: "#333" },
                    shrink: true, // ✅ ensures label is always visible
                  }}
                  InputProps={{
                    style: { fontWeight: 500 },
                  }}
                  sx={{
                    minWidth: "200px",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderWidth: "2px",
                      borderColor: "gray",
                    },
                  }}
                >
                  <MenuItem value="">
                    <em>Select Metal</em>
                  </MenuItem>
                  <MenuItem value="24 Gold">24 Gold</MenuItem>
                  <MenuItem value="22 Gold">22 Gold</MenuItem>
                  <MenuItem value="999 Silver">999 Silver</MenuItem>
                  <MenuItem value="995 Silver">995 Silver</MenuItem>
                  <MenuItem value="Gold Plated">Gold Plated</MenuItem>
                  <MenuItem value="Silver Plated">Silver Plated</MenuItem>
                </TextField>
              ) : key === "catalogue" ? (
                <TextField
                  select
                  label="Catalogue"
                  value={order.catalogue}
                  onChange={(e) =>
                    setOrder({
                      ...order,
                      catalogue: e.target.value,
                    })
                  }
                  error={!!orderErrors.catalogue}
                  helperText={orderErrors.catalogue || ""}
                  fullWidth
                  variant="outlined"
                  InputLabelProps={{
                    style: { color: "#333" },
                    shrink: true, // ✅ ensures label is always visible
                  }}
                  InputProps={{
                    style: { fontWeight: 500 },
                  }}
                  sx={{
                    minWidth: "200px",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderWidth: "2px",
                      borderColor: "gray",
                    },
                  }}
                >
                  <MenuItem value="">
                    <em>Select Catalogue</em>
                  </MenuItem>
                  <MenuItem value="Royal Gold">Royal Gold</MenuItem>
                  <MenuItem value="Star">Star</MenuItem>
                  <MenuItem value="SSP">SSP</MenuItem>
                  <MenuItem value="Navkar">Navkar</MenuItem>
                  <MenuItem value="Vardhaman">Vardhaman</MenuItem>
                  <MenuItem value="MJR">MJR</MenuItem>
                  <MenuItem value="MDC">MDC</MenuItem>
                  <MenuItem value="SWM">SWM</MenuItem>
                  <MenuItem value="OSS">OSS</MenuItem>
                  <MenuItem value="Gold Works">Gold Works</MenuItem>
                  <MenuItem value="Sri Mondal Jewels">
                    Sri Mondal Jewels
                  </MenuItem>
                  <MenuItem value="SK Jewels">SK Jewels</MenuItem>
                  <MenuItem value="Navratan Collection">
                    Navratan Collection
                  </MenuItem>
                  <MenuItem value="Tops Collection">Tops Collection</MenuItem>
                  <MenuItem value="Jhumkhi Collection">
                    Tops Collection
                  </MenuItem>
                  <MenuItem value="Royal Ringtone">Royal Ringtone</MenuItem>
                  <MenuItem value="Gold Bond">Gold Bond</MenuItem>
                  <MenuItem value="Shree Viswakarma">Shree Viswakarma</MenuItem>
                  <MenuItem value="Self">Self</MenuItem>
                </TextField>
              ) : key === "deliveryStatus" ? (
                <TextField
                  select
                  label="Delivery Status"
                  value={order.deliveryStatus}
                  onChange={(e) =>
                    setOrder({
                      ...order,
                      deliveryStatus: e.target.value,
                    })
                  }
                  error={!!orderErrors.deliveryStatus}
                  helperText={orderErrors.deliveryStatus || ""}
                  fullWidth
                  variant="outlined"
                  InputLabelProps={{
                    style: { color: "#333" },
                    shrink: true, // ✅ ensures label is always visible
                  }}
                  InputProps={{
                    style: { fontWeight: 500 },
                  }}
                  sx={{
                    minWidth: "200px",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderWidth: "2px",
                      borderColor: "gray",
                    },
                  }}
                >
                  <MenuItem value="">
                    <em>Select Delivery Status</em>
                  </MenuItem>
                  <MenuItem value="Delivered">Delivered</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                </TextField>
              ) : key === "deliveryDate" ? (
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Delivery Date"
                    value={
                      order.deliveryDate ? dayjs(order.deliveryDate) : null
                    }
                    onChange={(newValue) =>
                      setOrder({
                        ...order,
                        deliveryDate: newValue
                          ? newValue.format("YYYY-MM-DD")
                          : "",
                      })
                    }
                    format="MM/DD/YYYY" // 👈 THIS IS WHAT YOU WANT
                    disablePast // 👈 blocks yesterday dates
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!orderErrors.deliveryDate,
                        helperText: orderErrors.deliveryDate || "",
                      },
                    }}
                  />
                </LocalizationProvider>
              ) : key === "workStatus" ? (
                <TextField
                  select
                  label="Work Status"
                  value={order.workStatus}
                  onChange={(e) =>
                    setOrder({
                      ...order,
                      workStatus: e.target.value,
                    })
                  }
                  error={!!orderErrors.workStatus}
                  helperText={orderErrors.workStatus || ""}
                  fullWidth
                  variant="outlined"
                  InputLabelProps={{
                    style: { color: "#333" },
                    shrink: true, // ✅ ensures label is always visible
                  }}
                  InputProps={{
                    style: { fontWeight: 500 },
                  }}
                  sx={{
                    minWidth: "200px",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderWidth: "2px",
                      borderColor: "gray",
                    },
                  }}
                >
                  <MenuItem value="">
                    <em>Select Work Status</em>
                  </MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Done">Done</MenuItem>
                </TextField>
              ) : key === "itemName" ? (
                     <Autocomplete
  freeSolo
  open={itemDropdownOpen && itemOptions.length > 0}
  onOpen={() => {
    if (itemOptions.length > 0) {
      setItemDropdownOpen(true);
    }
  }}
  onClose={() => setItemDropdownOpen(false)}
  autoHighlight
  options={itemOptions}
  inputValue={itemInputValue}
  value={order.itemName || ""}
  filterOptions={(options, state) =>
    options.filter((option) =>
      option.toLowerCase().includes(state.inputValue.toLowerCase())
    )
  }
  disabled={isEditing || (isPrefilled && (key as string) !== "discount")}
onInputChange={(_, newInputValue) => {
  const formattedValue = capitalizeWords(newInputValue);

  setItemInputValue(formattedValue);

  setOrder((prev) => ({
    ...prev,
    itemName: formattedValue,
    metalPrice: isEditing
  ? prev.metalPrice
  : getUpdatedMetalPrice(
      prev.metal,
      formattedValue,
      metalPriceAdjustment
    ),
  }));

  if (itemOptions.length > 0) {
    setItemDropdownOpen(true);
  }

  if (orderErrors.itemName) {
    setOrderErrors((prev) => ({
      ...prev,
      itemName: "",
    }));
  }
}}
  onChange={(_, newValue) => {
    const selectedValue = newValue || "";

    setItemInputValue(selectedValue);

    setOrder((prev) => ({
      ...prev,
      itemName: selectedValue,
     metalPrice: isEditing
  ? prev.metalPrice
  : getUpdatedMetalPrice(
      prev.metal,
      selectedValue,
      metalPriceAdjustment
    ),
  }));

    setItemDropdownOpen(false);
  }}
  noOptionsText={
    order.metal
      ? "No matching item found. Type full name and submit to add."
      : "Please select metal first"
  }
  renderInput={(params) => (
    <TextField
      {...params}
      label="Item Name"
      placeholder="Search or add item..."
      error={!!orderErrors.itemName}
      helperText={orderErrors.itemName || ""}
      fullWidth
      variant="outlined"
      InputLabelProps={{
        style: { color: "#333" },
        shrink: true,
      }}
      sx={{
        minWidth: "200px",
        "& .MuiOutlinedInput-notchedOutline": {
          borderWidth: "2px",
          borderColor: "gray",
        },
      }}
    />
  )}
/>
             ) : (
  <>
  {key === "metalPrice" && order.metal === "24 Gold" && (
  <Box
    sx={{
      position: "absolute",
      top: "-38px",
      left: 0,
      display: "flex",
      alignItems: "center",
      gap: 0.4,
      zIndex: 2,
    }}
  >
    {[
      { amount: 500, color: "#D32F2F"  },
      { amount: 600, color:  "#1976D2"},
      { amount: 700, color: "#ED6C02" },
      { amount: 800, color: "#2E7D32" },
       { amount: 1000, color: "#9a1c65" },
    ].map(({ amount, color }) => (
      <Button
        key={amount}
        size="small"
        variant={
          metalPriceAdjustment === amount ? "contained" : "outlined"
        }
        onClick={() => {
          setMetalPriceAdjustment(amount);

          setOrder((prev) => ({
            ...prev,
            metalPrice: getUpdatedMetalPrice(
              prev.metal,
              prev.itemName,
              amount
            ),
          }));
        }}
      sx={{
  minWidth: "54px",
  px: 0.8,
  py: 0.2,
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: 1.4,
  color: metalPriceAdjustment === amount ? "#fff" : color,
  backgroundColor:
    metalPriceAdjustment === amount ? color : "#fff",
  border: `1.2px solid ${color}`,
  borderRadius: "16px",
  "&:hover": {
    backgroundColor: color,
    color: "#fff",
  },
}}
      >
        +{amount}
      </Button>
    ))}
  </Box>
)}

    <TextField
      {...thickTextFieldProps}
                  label={
  key === "making_charges" && platedOrder
    ? "Total Item Price"
    : key
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
}
                  type={typeof value === "number" ? "number" : "text"}
                  onWheel={
                    typeof value === "number"
                      ? (e) => (e.target as HTMLInputElement).blur()
                      : undefined
                  }
                  inputProps={{
                    ...(typeof value === "number" && {
                      onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                          e.preventDefault();
                        }
                      },
                    }),
                  }}
                  InputLabelProps={
                    key.includes("date") ? { shrink: true } : undefined
                  }
                  value={
                    typeof value === "number" && value === 0
                      ? "" // show empty instead of 0
                      : value
                  }
                  error={!!orderErrors[key]}
                  helperText={orderErrors[key] || ""}
                  onChange={(e) => {
                    const newValue =
                      typeof value === "number"
                        ? e.target.value === "" // allow clearing
                          ? 0
                          : Number(e.target.value)
                        : e.target.value;

                    const updatedOrder = { ...order, [key]: newValue };

                    // If one of the weight fields changes → recalc gross_weight
                    if (
                      [
                        "metal_weight",
                        "stone_weight",
                        "wax_weight",
                        "diamond_weight",
                        "bits_weight",
                        "enamel_weight",
                        "pearls_weight",
                        "other_weight",
                      ].includes(key)
                    ) {
                      updatedOrder.gross_weight =
                        calculateGrossWeight(updatedOrder);
                    }

                    setOrder(updatedOrder);

                    if (orderErrors[key]) {
                      setOrderErrors((prev) => ({ ...prev, [key]: "" }));
                    }
                  }}
                  disabled={
                    key === "gross_weight" ||
                    key === "metalPrice" ||
                    (!isEditing && isPrefilled && key !== "discount")
                  }
 InputProps={{
  readOnly:
    key === "gross_weight" ||
    key === "metalPrice" ||
    key === "barcodeValue" ||
    key === "itemCode",
}}

sx={
  key === "metalPrice"
    ? {
        "& .MuiInputBase-input.Mui-disabled": {
          WebkitTextFillColor: "#333333",
          color: "#333333",
          fontWeight: 500,
          fontSize: "16px",
          opacity: 1,
        },
        "& .MuiInputLabel-root.Mui-disabled": {
          color: "#333333",
        },
      }
    : {}
}
/>
                 </>
              )}
            </Box>
          ))}
        </Box>

        <Box display="flex" justifyContent="flex-end" mt={4} gap={2}>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleClearOrder}
          >
            Clear
          </Button>
          <Button
            variant="contained"
            disabled={false}
            onClick={async () => {
  window.scrollBy({ top: window.innerHeight, behavior: "smooth" });

  if (!validateOrderBeforeSubmit()) {
  return;
}

await saveNewItemNameIfNeeded();

if (isEditing) {
  await handleUpdateOrder();
} else {
  await handleOrderSubmit();
}
}}
          >
            {isEditing ? "Update" : "Submit"}
          </Button>
        </Box>
      </Paper>

      {ordersList.length > 0 && (
        <Paper
          elevation={4}
          className="p-6 mt-6 rounded-3xl bg-white/75 backdrop-blur-lg border border-[#d0b3ff] shadow-[0_10px_30px_rgba(136,71,255,0.3)]"
        >
          <h3 className=" text-3xl font-bold mb-10 text-blue-600">
            Order Summary
          </h3>
          <Box
            sx={{
              width: "100%",
              overflowX: "auto", // allows horizontal scrolling on small screens
            }}
          >
            <Table sx={{ minWidth: 800 /* ensure table doesn’t collapse */ }}>
           <thead className="bg-gray-200">
  <tr>
    <th className="border px-3 py-2">Order ID</th>
    <th className="border px-3 py-2">Item</th>
    <th className="border px-3 py-2">Metal</th>
    <th className="border px-3 py-2">Weight</th>
    <th className="border px-3 py-2">Total</th>

    {routePrefix !== "/sales" && (
      <th className="border px-3 py-2">Worker</th>
    )}

    <th className="border px-3 py-2">View</th>

    {routePrefix !== "/sales" && (
      <>
        <th className="border px-3 py-2">Edit</th>
        <th className="border px-3 py-2">Delete</th>
      </>
    )}
  </tr>
</thead>

              <TableBody>
                {ordersList.map((ord) => (
                  <TableRow key={ord.orderId}>
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ord.orderId}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ord.itemName}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ord.metal}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                       {isPlatedMetal(ord.metal)
  ? "-"
  : (ord.metal_weight ?? "-")}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ord.total_item_amount}
                      </div>
                    </TableCell>
{routePrefix !== "/sales" && (
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ord.workerPay ? (
                          ord.workerPay.fullName
                        ) : (
                          <IconButton
                            size="medium"
                            sx={{
                              color: "#9C27B0",
                              "&:hover": { backgroundColor: "#E0E0E0" },
                              borderRadius: "50%", // ✅ ensures round hover effect
                            }}
                            onClick={() => {
                              setAssignOrderId(ord.orderId);
                              setSelectedWorkerId("");
                              setWorkerPayAmount("");
                              setWorkerPayWastage("");
                              setAssignDialogOpen(true);
                            }}
                          >
                            <PersonAddIcon fontSize="medium" />
                          </IconButton>
                        )}
                      </div>
                    </TableCell>
)}
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        <IconButton
                          size="medium"
                          color="primary"
                          sx={{
                            "&:hover": { backgroundColor: "#E0E0E0" },
                          }}
                          onClick={() => handleViewMore(ord.orderId)}
                        >
                          <VisibilityIcon fontSize="medium" />
                        </IconButton>
                      </div>
                    </TableCell>
{routePrefix !== "/sales" && (
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ord.deliveryStatus === "Canceled" ||
ord.delivery_status === "Canceled" ? (
                          <>-</>
                        ) : (
                          <IconButton
                            size="small"
                            color="warning"
                            sx={{
                              "&:hover": { backgroundColor: "#E0E0E0" },
                            }}
                            
                            onClick={() => {
                              console.log("EDIT ORDER:", ord.orderId);
console.log("DB METAL PRICE:", ord.metalPrice);
                              setOrder({
                                metal: ord.metal || "",
                                metalPrice: ord.metalPrice ?? 0,
                                itemName: ord.itemName || "",
                                catalogue: ord.catalogue || "",
                                design: ord.design || "",
                                size: String(ord.size || ""),
                                metal_weight: ord.metal_weight || 0,
                                wastage: ord.wastage || 0,
                                making_charges: ord.making_charges || 0,
                                stone_weight: ord.stone_weight || 0,
                                stone_amount: ord.stone_amount || 0,
                                wax_weight: ord.wax_weight || 0,
                                wax_amount: ord.wax_amount || 0,
                                diamond_weight: ord.diamond_weight || 0,
                                diamond_amount: ord.diamond_amount || 0,
                                bits_weight: ord.bits_weight || 0,
                                bits_amount: ord.bits_amount || 0,
                                enamel_weight: ord.enamel_weight || 0,
                                enamel_amount: ord.enamel_amount || 0,
                                pearls_weight: ord.pearls_weight || 0,
                                pearls_amount: ord.pearls_amount || 0,
                                other_weight: ord.other_weight || 0,
                                other_amount: ord.other_amount || 0,
                                gross_weight: ord.gross_weight || 0,
                                stockBox: ord.stockBox || "",
                                itemCode: ord.itemCode || "",

                                discount: ord.discount || 0,
                                barcodeValue: ord.barcodeValue || "",
                                deliveryStatus:
                                  ord.deliveryStatus ||
                                  ord.delivery_status ||
                                  "",
                                deliveryDate: ord.deliveryDate
                                  ? new Date(ord.deliveryDate)
                                      .toISOString()
                                      .split("T")[0]
                                  : "",
                                workStatus:
                                  ord.workStatus || ord.work_status || "",
                                total_item_amount: calculateTotals(
                                  ord,
                                  ord.metalPrice,
                                ).total_item_amount,
                              });
setItemInputValue(ord.itemName || "");
setItemDropdownOpen(false);
                              setIsEditing(true);
                              setEditingOrderId(ord.orderId); // still keep the orderId in a separate state
                              setOrderErrors({});
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        )}
                      </div>
                    </TableCell>
)}
{routePrefix !== "/sales" && (
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ord.deliveryStatus === "Canceled" ||
ord.delivery_status === "Canceled" ? (
                          <CheckCircleIcon color="success" />
                        ) : editBillDetails === "editBill" ? (
                          "-"
                        ) : (
                          <IconButton
                            size="small"
                            sx={{
                              color: "#A0522D",
                              "&:hover": { backgroundColor: "#E0E0E0" },
                            }}
                            onClick={() => handleClickOrderOpen(ord.orderId)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </div>
                    </TableCell>
)}

                  </TableRow>
                ))}
                <Dialog open={orderOpen} onClose={handleOrderClose}>
                  <DialogTitle>Confirm Deletion</DialogTitle>
                  <DialogContent>
                    <DialogContentText>
                      Are you sure you want to delete this order item with ID:
                      <strong>{slectOrderId}</strong>?
                    </DialogContentText>
                  </DialogContent>
                  <DialogActions>
                    <Button onClick={handleOrderClose} color="primary">
                      No
                    </Button>
                    <Button onClick={handleOrderDelete} color="error" autoFocus>
                      Yes, Delete
                    </Button>
                  </DialogActions>
                </Dialog>
              </TableBody>
            </Table>
          </Box>
          <div ref={bottomOrderRef} style={{ height: "1px" }} />
        </Paper>
      )}

      {showExchangeForm && (
        <div ref={exchangeFormRef}>
          <Paper
            elevation={0}
            sx={{
              mt: 6,
              padding: 4,
              borderRadius: "24px",
              backgroundColor: "rgba(255, 255, 255, 0.75)",
              backdropFilter: "blur(12px)",
              border: "1px solid #d0b3ff",
              boxShadow: "0px 10px 30px rgba(136, 71, 255, 0.3)",
            }}
          >
            <Typography
              variant="h5"
              fontWeight="bold"
              color="primary"
              gutterBottom
              mb={4}
            >
              Exchange / Return
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr", // 12 columns → 1 column on xs
                  sm: "repeat(2, 1fr)", // 6 columns → 2 columns on sm
                  md: "repeat(3, 1fr)", // 4 columns → 3 columns on md
                  lg: "repeat(4, 1fr)", // 3 columns → 4 columns on lg
                },
                gap: 3, // spacing between items (like Grid spacing={3})
              }}
            >
              {Object.entries(exchange).map(([key, value]) => (
                <Box key={key}>
                  {key === "exchange_metal" ? (
                    // 🔸 Dropdown for metal type
                    <TextField
                      select
                      label="Exchange Metal"
                      value={exchange.exchange_metal}
                      onChange={(e) =>
                        setExchange({
                          ...exchange,
                          exchange_metal: e.target.value,
                        })
                      }
                      error={!!exchangeErrors.exchange_metal}
                      helperText={exchangeErrors.exchange_metal || ""}
                      fullWidth
                      variant="outlined"
                      InputLabelProps={{
                        style: { color: "#333" },
                        shrink: true,
                      }}
                      InputProps={{
                        style: { fontWeight: 500 },
                      }}
                      sx={{
                        minWidth: "200px",
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderWidth: "2px",
                          borderColor: "gray",
                        },
                      }}
                    >
                      <MenuItem value="">
                        <em>Select Metal</em>
                      </MenuItem>
                      <MenuItem value="Gold">Gold</MenuItem>
                      <MenuItem value="Silver">Silver</MenuItem>
                      <MenuItem value="24 Gold">24 Gold</MenuItem>
                      <MenuItem value="22 Gold">22 Gold</MenuItem>
                      <MenuItem value="999 Silver">999 Silver</MenuItem>
                      <MenuItem value="995 Silver">995 Silver</MenuItem>
                    </TextField>
                  ) : key === "exchange_metal_price" ? (
                    // 🔸 Editable Exchange Metal Price field
                    <TextField
                      {...thickTextFieldProps}
                      label="Exchange Metal Price"
                      type="number"
                      onWheel={
                        typeof value === "number"
                          ? (e) => (e.target as HTMLInputElement).blur()
                          : undefined
                      }
                      inputProps={{
                        ...(typeof value === "number" && {
                          onKeyDown: (
                            e: React.KeyboardEvent<HTMLInputElement>,
                          ) => {
                            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                              e.preventDefault();
                            }
                          },
                        }),
                      }}
                      value={
                        exchange.exchange_metal_price === 0
                          ? ""
                          : exchange.exchange_metal_price
                      }
                      onChange={(e) => {
                        const newPrice = Number(e.target.value) || 0;
                        setExchange((prev) => ({
                          ...prev,
                          exchange_metal_price: newPrice,
                          exchange_item_amount: Math.round(
                            (newPrice * prev.exchange_purity_weight) / 10,
                          ),
                        }));
                      }}
                      fullWidth
                      variant="outlined"
                      error={!!exchangeErrors.exchange_metal_price}
                      helperText={exchangeErrors.exchange_metal_price || ""}
                    />
                  ) : (
                    // 🔸 Default for other fields
                    <TextField
                      {...thickTextFieldProps}
          label={key
  .replace(/_/g, " ")
  .replace(/\b\w/g, (c) => c.toUpperCase())}
                      type={typeof value === "number" ? "number" : "text"}
                      onWheel={
                        typeof value === "number"
                          ? (e) => (e.target as HTMLInputElement).blur()
                          : undefined
                      }
                      inputProps={{
                        ...(typeof value === "number" && {
                          onKeyDown: (
                            e: React.KeyboardEvent<HTMLInputElement>,
                          ) => {
                            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                              e.preventDefault();
                            }
                          },
                        }),
                      }}
                      InputLabelProps={
                        key.includes("date") ? { shrink: true } : undefined
                      }
                      value={
                        typeof value === "number" && value === 0 ? "" : value
                      }
                      error={!!exchangeErrors[key]}
                      helperText={exchangeErrors[key] || ""}
                      onChange={(e) => {
                        const newValue =
                          typeof value === "number"
                            ? e.target.value === ""
                              ? 0
                              : Number(e.target.value)
                            : key === "exchange_metal_name"
                              ? e.target.value
                                  .split(" ")
                                  .map(
                                    (word) =>
                                      word.charAt(0).toUpperCase() +
                                      word.slice(1).toLowerCase(),
                                  )
                                  .join(" ")
                              : e.target.value;

                        setExchange((prev) => ({
                          ...prev,
                          [key]: newValue,
                          // ✅ recalc item amount if purity weight changes
                          exchange_item_amount:
                            key === "exchange_purity_weight"
                              ? Math.round(
                                  (prev.exchange_metal_price *
                                    Number(e.target.value || 0)) /
                                    10,
                                )
                              : prev.exchange_item_amount,
                        }));
                      }}
                    />
                  )}
                </Box>
              ))}
            </Box>

            <Box display="flex" justifyContent="flex-end" mt={4}>
              <Button
                variant="contained"
                onClick={
                  isEditing ? handleUpdateExchange : handleExchangeSubmit
                }
              >
                {isEditing ? "Update Exchange" : "Submit Exchange"}
              </Button>
            </Box>
          </Paper>
        </div>
      )}

      {exchangeList.length > 0 && (
        <Paper
          elevation={4}
          className="p-6 mt-6 rounded-3xl bg-white/75 backdrop-blur-lg border border-[#d0b3ff] shadow-[0_10px_30px_rgba(136,71,255,0.3)]"
        >
          <h3 className=" text-3xl font-bold mb-10 text-blue-600">
            Exchange / Return Summary
          </h3>
          <Box
            sx={{
              width: "100%",
              overflowX: "auto", // allows horizontal scrolling on small screens
            }}
          >
            <Table sx={{ minWidth: 800 /* ensure table doesn’t collapse */ }}>
              <thead className="bg-gray-200">
                <tr>
                  <th className="border px-3 py-2">ID</th>
                  <th className="border px-3 py-2">Order ID</th>
                  <th className="border px-3 py-2">Metal</th>
                  <th className="border px-3 py-2">Name</th>
                  <th className="border px-3 py-2">Gross Weight</th>
                  <th className="border px-3 py-2">Weight</th>
                  <th className="border px-3 py-2">Purity</th>
                  <th className="border px-3 py-2">Metal Price</th>
                  <th className="border px-3 py-2">Amount</th>
                    {routePrefix !== "/sales" && (
      <>
                  <th className="border px-3 py-2">Edit</th>
                  <th className="border px-3 py-2">Delete</th>
                    </>
    )}
                </tr>
              </thead>

              <TableBody>
                {exchangeList.map((ex) => (
                  <TableRow key={ex.oldItemId}>
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.oldItemId}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.orderId}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.exchange_metal}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.exchange_metal_name}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.exchange_metal_gross_weight}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.exchange_metal_weight}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.exchange_purity_weight}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.exchange_metal_price}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {ex.exchange_item_amount}
                      </div>
                    </TableCell>

{routePrefix !== "/sales" && (
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        <IconButton
                          size="small"
                          color="warning"
                          sx={{
                            "&:hover": { backgroundColor: "#E0E0E0" },
                          }}
                          onClick={() => {
                            const rest = { ...ex }; // copy the object
                            delete rest.orderId; // remove orderId safely
                            setExchange(rest);
                            setShowExchangeForm((prev) => !prev);
                            setIsEditing(true);
                            setEditingExchangeId(ex.oldItemId);
                            setExchangeErrors({});
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                      </div>
                    </TableCell>

                 )}   
{routePrefix !== "/sales" && (
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {order.deliveryStatus === "Canceled" ? (
                          <CheckCircleIcon color="success" />
                        ) : editBillDetails === "editBill" ? (
                          "-"
                        ) : (
                          <IconButton
                            size="small"
                            sx={{
                              color: "#A0522D",
                              "&:hover": { backgroundColor: "#E0E0E0" },
                            }}
                            onClick={() => handleClickOldItemOpen(ex.oldItemId)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </div>
                    </TableCell>
                    )}
                  </TableRow>
                ))}
                <Dialog open={oldItemOpen} onClose={handleOldItemClose}>
                  <DialogTitle>Confirm Deletion</DialogTitle>
                  <DialogContent>
                    <DialogContentText>
                      Are you sure you want to delete this exchange / old item
                      with ID: <strong>{slectOldItemId}</strong>?
                    </DialogContentText>
                  </DialogContent>
                  <DialogActions>
                    <Button onClick={handleOldItemClose} color="primary">
                      No
                    </Button>
                    <Button onClick={handleOldDelete} color="error" autoFocus>
                      Yes, Delete
                    </Button>
                  </DialogActions>
                </Dialog>
              </TableBody>
            </Table>
          </Box>
        </Paper>
      )}
      <Box display="flex" justifyContent="flex-end" mt={3}>
        {!fromBillDetails && (
          <Button
            variant="contained"
            color="primary"
            onClick={handleBillGenerate}
            sx={{
              position: "relative",
              overflow: "hidden",
              color: "#fff",
              fontWeight: "bold",
              textTransform: "none",
              borderRadius: "8px",
            }}
          >
            {location.state?.fromBillEdit ||
            localStorage.getItem("checkEditBill") === "YesEdit"
              ? "Update Generate Bill"
              : "Bill Generate"}
          </Button>
        )}

        <style>
          {`
      @keyframes waveBright {
        0% {
          background-position: 0% 50%;
        }
        100% {
          background-position: 200% 50%;
        }
      }
    `}
        </style>
      </Box>

      {isFromBillEdit && (
        <Box display="flex" justifyContent="center" mt={4} mb={4}>
          <Button
            variant="contained"
            color="success"
            onClick={handleBillGenerate}
            sx={{
              px: 5,
              py: 1.5,
              borderRadius: "12px",
              fontWeight: "bold",
              fontSize: "16px",
              textTransform: "none",
            }}
          >
            Update Bill
          </Button>
        </Box>
      )}

      {qrScannerOpen && (
  <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 p-4">

    <div className="w-full max-w-[480px] rounded-2xl bg-white p-4 shadow-2xl">

      <div className="mb-3 flex items-center justify-between">

        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Scan Jewellery QR
          </h2>

          <p className="text-sm text-gray-500">
            Point the camera at the QR code
          </p>
        </div>

        <IconButton
          onClick={() =>
            setQrScannerOpen(false)
          }
        >
          <CloseIcon />
        </IconButton>

      </div>

      <div className="relative overflow-hidden rounded-xl bg-black">

        <video
          id="order-mobile-qr-camera"
          playsInline
          autoPlay
          muted
          className="h-[380px] w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">

          <div className="h-[220px] w-[220px] rounded-2xl border-4 border-white shadow-lg" />

        </div>

      </div>

      {cameraError && (
        <div className="mt-3 rounded-lg bg-red-100 p-3 text-sm font-semibold text-red-700">
          {cameraError}
        </div>
      )}

      <p className="mt-3 text-center text-sm text-gray-500">
        QR will be detected automatically
      </p>

    </div>

  </div>
)}

      <Dialog
        open={assignDialogOpen}
        onClose={() => setAssignDialogOpen(false)}
      >
        <DialogTitle>Assign Worker</DialogTitle>
        <DialogContent>
          <TextField
            select
            label="Select Worker"
            fullWidth
            value={selectedWorkerId}
            onChange={(e) => setSelectedWorkerId(Number(e.target.value))}
            sx={{ mb: 2, mt: 1 }}
          >
            {workerList.map((worker) => (
              <MenuItem key={worker.workerId} value={worker.workerId}>
                {worker.fullName}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Worker Pay Amount"
            type="number"
            inputProps={{
              step: "any",
              onKeyDown: (e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                }
              },
            }}
            onWheel={(e) => (e.target as HTMLInputElement).blur()}
            fullWidth
            value={workerPayAmount}
            onChange={(e) => setWorkerPayAmount(e.target.value)}
            sx={{ mb: 2 }} // 👈 margin-bottom = spacing(2)
          />
          <TextField
            label="Worker Pay Wastage"
            type="number"
            inputProps={{
              step: "any",
              onKeyDown: (e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                }
              },
            }}
            onWheel={(e) => (e.target as HTMLInputElement).blur()}
            fullWidth
            value={workerPayWastage}
            onChange={(e) => setWorkerPayWastage(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialogOpen(false)} color="secondary">
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (
                !assignOrderId ||
                !selectedWorkerId ||
                (!workerPayAmount && !workerPayWastage) // both empty
              ) {
                alert(
                  "Please fill all required fields (enter either amount or wastage)",
                );
                return;
              }

              try {
                // ✅ 1. Make API call
                const requestBody: any = {
                  workerId: selectedWorkerId,
                };

                requestBody.workPay = Number(workerPayAmount);

                requestBody.wastage = Number(workerPayWastage);

                await api.post(
                  `/admin/addWorkerPay/${assignOrderId}`,
                  requestBody,
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  },
                );

                // ✅ 2. Find the selected worker name from workerList
                const selectedWorker = workerList.find(
                  (w) => w.workerId === selectedWorkerId,
                );

                // ✅ 3. Update the ordersList state manually to show the name
                const updatedOrders = ordersList.map((order) =>
                  order.orderId === assignOrderId
                    ? {
                        ...order,
                        workerPay: {
                          fullName: selectedWorker?.fullName || "Assigned",
                        },
                      }
                    : order,
                );

                setOrdersList(updatedOrders);

                // ✅ 4. Persist updated state
                sessionStorage.setItem(
                  "ordersState",
                  JSON.stringify({ ordersList: updatedOrders, exchangeList }),
                );

                // ✅ 5. Close dialog
                setAssignDialogOpen(false);
              } catch (error) {
                console.error("Failed to assign worker:", error);
                alert("Failed to assign worker");
              }
            }}
            color="primary"
            variant="contained"
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Orders;
