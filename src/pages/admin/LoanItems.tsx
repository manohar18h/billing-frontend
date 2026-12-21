import React, { useState, useRef, useEffect } from "react";
import { Checkbox, ListItemText } from "@mui/material";

import {
  TextField,
  Button,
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
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "@/services/api";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import { Box } from "@mui/system";

const LoanItems: React.FC = () => {
  const [itemErrors, setItemErrors] = useState<{ [key: string]: string }>({});
  const [isEditing, setIsEditing] = useState(false);
  const [itemsList, setItemsList] = useState<any[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("");
  const [payType, setPayType] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const showItemsList = location.state?.showItemsList || false;
  const fromLoanCustomer = location.state?.fromLoanCustomer || false;
  const fromBillLoanDetails = location.state?.fromBillLoanDetails || false;
  const numericLoanId = location.state?.loanId || null; // read from state
  const fromLoanCustomerDetails =
    location.state?.fromLoanCustomerDetails || false;
  const from = location.state?.from;

  const bottomOrderRef = useRef<HTMLDivElement | null>(null);

  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const token = localStorage.getItem("token");
  const [editBillLoanDetails, setEditBillLoanDetails] = useState<string | null>(
    null,
  );

  const [itemInputValue, setItemInputValue] = useState("");
const [bookingGoldWeight, setBookingGoldWeight] = useState("");
const [interestRateInput, setInterestRateInput] = useState("");
const [bookingGoldRate, setBookingGoldRate] = useState("");
const [bookingRateAdjustment, setBookingRateAdjustment] = useState(0);
const [bookingDepositDate, setBookingDepositDate] = useState(
  new Date().toISOString().slice(0, 10)
);
  const loanCustomerId =
    location.state?.loanCustomerId || localStorage.getItem("loanCustomerId");

const billLoanNumber = fromBillLoanDetails
  ? location.state?.billLoanNumber || localStorage.getItem("billLoanNumber")
  : null;

  const hasBillNo = Boolean(billLoanNumber);

const lockAfterBillFields = [
  "total_amount",
  "total_amount1",
  "paymentMethod1",
  "total_amount2",
  "paymentMethod2",
];

  const asNumber = (v: number | string | null | undefined): number =>
    v == null || v === "" ? 0 : Number(v);



const validateFullPrincipalPayment = (): boolean => {
  if (payType !== "Paying Principle") {
    return true;
  }

  const selectedItem = itemsList.find(
    (itm) => itm.loanId === selectedItemId
  );

  if (!selectedItem) {
    alert("Loan item details not found.");
    return false;
  }

  const enteredAmount = Number(payAmount);
  const principalDue = asNumber(selectedItem.due_amount);

  // Allow partial principal payments
  const isFullPrincipalPayment =
    principalDue > 0 &&
    Math.abs(enteredAmount - principalDue) < 0.01;

  if (!isFullPrincipalPayment) {
    return true;
  }

  const interestDue = asNumber(
    selectedItem.due_interest_amount
  );

  const deliveryStatus = String(
    selectedItem.deliveryStatus ||
    selectedItem.delivery_status ||
    ""
  ).trim().toLowerCase();

  const errors: string[] = [];

  if (interestDue > 0.005) {
    errors.push(
      `Outstanding interest amount is ₹${interestDue}. Please clear the interest first.`
    );
  }

  if (deliveryStatus !== "delivered") {
    errors.push(
      `Loan item delivery status is "${selectedItem.deliveryStatus || selectedItem.delivery_status || "Unknown"}". Please deliver the item first.`
    );
  }

  if (errors.length > 0) {
    alert(
      "Cannot complete full principal payment.\n\n" +
      errors.join("\n\n")
    );
    return false;
  }

  return true;
};



  const formatMoney = (v: number | string): string => {
    const num = Number(v);
    if (isNaN(num)) return "0"; // fallback if not a valid number

    return num.toLocaleString("en-IN", {
      maximumFractionDigits: 0, // no decimals
    });
  };

  const handleClearitem = () => {
    setItem({
      metal: "",
      itemName: [] as string[],
      gross_weight: 0.0,
      net_weight: 0.0,
      rate_of_interest: 0.0,
       bookingGoldRate: 0.0,
      total_amount: 0.0,
      total_amount1: 0.0,
      paymentMethod1: "",
      total_amount2: 0.0,
      paymentMethod2: "",
      due_interest_amount: 0.0,
      itemStatus: "",
      deliveryStatus: "",
    });
    setItemErrors({});
setItemInputValue("");
setInterestRateInput("");
setBookingRateAdjustment(0);
  };

  const [item, setItem] = useState({
    metal: "",
    itemName: [] as string[],
    gross_weight: 0.0,
    net_weight: 0.0,
    rate_of_interest: 0.0,
     bookingGoldRate: 0.0,
    total_amount: 0.0,
    total_amount1: 0.0,
    paymentMethod1: "",
    total_amount2: 0.0,
    paymentMethod2: "",
    due_interest_amount: 0.0,
    itemStatus: "",
    deliveryStatus: "",
  });
 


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
const [itemOptions, setItemOptions] = useState<string[]>([]);
  const [itemOpen, setItemOpen] = useState(false);
  const [selectItemId, setSlectItemId] = useState<number | null>(null);
  const handleClickItemOpen = (id: number) => {
    setSlectItemId(id);
    setItemOpen(true);
  };

  const getMetalTypeForItemApi = (metal: string) => {
  if (metal === "24 Gold" || metal === "22 Gold" || metal === "Gold") return "Gold";
  if (
    metal === "999 Silver" ||
    metal === "995 Silver" ||
    metal === "Silver"
  )
    return "Silver";
  return "";
};

const getBookingMetalRate = (metal: string): number => {
  switch (metal) {
    case "24 Gold":
      return Number(localStorage.getItem("Gold24Price")) || 0;

    case "22 Gold":
      return Number(localStorage.getItem("Gold22Price")) || 0;

    case "999 Silver":
      return Number(localStorage.getItem("Silver999Price")) || 0;

    case "995 Silver":
      return Number(localStorage.getItem("Silver995Price")) || 0;

    default:
      return 0;
  }
};


const calculateBookingTotal = (
  weight: number | string,
  rate: number | string
): number => {
  const grossWeight = Number(weight) || 0;
  const metalRate = Number(rate) || 0;

  return (grossWeight * metalRate) / 10;
};

useEffect(() => {
  const metalType = getMetalTypeForItemApi(item.metal);

  if (!metalType) {
    setItemOptions([]);
    return;
  }

  api
    .get<{ itemName: string }[]>(`/admin/item-names/${metalType}`, {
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
    });
}, [item.metal, token]);

const getFinalItemNames = () => {
  const pending = itemInputValue.trim();

  const names = [
    ...item.itemName,
    ...(pending ? [pending] : []),
  ]
    .map((name) => capitalizeWords(String(name).trim()))
    .filter(Boolean);

  return Array.from(new Set(names));
};

const saveNewItemNamesIfNeeded = async (finalNames: string[]) => {
  const metalType = getMetalTypeForItemApi(item.metal);
  if (!metalType) return;

  const newNames = finalNames.filter(
    (name) =>
      !itemOptions.some(
        (option) => option.toLowerCase() === name.toLowerCase(),
      ),
  );

  for (const itemName of newNames) {
    await api.post(
      "/admin/item-names",
      { metalType, itemName },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  }

  if (newNames.length > 0) {
    setItemOptions((prev) =>
      Array.from(new Set([...prev, ...newNames])).sort(),
    );
  }
};

const isBookingItem = (itemName: string[] | string) => {
  const names = Array.isArray(itemName)
    ? itemName
    : String(itemName || "").split(",");

  return names.some(
    (name) => name.trim().toLowerCase() === "booking"
  );
};

const selectedLoanItem = itemsList.find(
  (itm) => itm.loanId === selectedItemId
);

const selectedIsBooking = selectedLoanItem
  ? isBookingItem(selectedLoanItem.itemName)
  : false;

const capitalizeWords = (text: string) => {
  return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

  const handleItemClose = () => {
    setItemOpen(false);
    setSlectItemId(null);
  };

  const handleItemSubmit = async (finalItem = item) => {
   
const bookingItem = isBookingItem(finalItem.itemName);


const bookingPaidAmount =
  asNumber(finalItem.total_amount1) +
  asNumber(finalItem.total_amount2);

if (bookingItem) {
  const totalAmount = asNumber(finalItem.total_amount);

  if (Math.abs(bookingPaidAmount - totalAmount) > 0.01) {
    alert("Booking registration must be fully paid.");
    return;
  }

  if (
    bookingPaidAmount <= 0 ||
    (asNumber(finalItem.total_amount1) > 0 &&
      !finalItem.paymentMethod1) ||
    (asNumber(finalItem.total_amount2) > 0 &&
      !finalItem.paymentMethod2)
  ) {
    alert("Enter valid payment amounts and select their payment methods.");
    return;
  }
}

const payload = {
  ...finalItem,
  itemName: Array.isArray(finalItem.itemName)
    ? finalItem.itemName.join(", ")
    : finalItem.itemName,
  ...(bookingItem ? { paid_amount: bookingPaidAmount } : {}),
};

    console.log("Request Body:", JSON.stringify(payload, null, 2));

    try {
      const response = await api.post(
        `/admin/addLoanItem/${loanCustomerId}`,
        payload, // ✅ send converted payload
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const updatedItems = [...itemsList, response.data];
      localStorage.setItem("AllowExEdit", "AllowExEdit");

      setItemsList(updatedItems);
      setItemErrors({});
      handleClearitem();

      sessionStorage.setItem(
        "itemsState",
        JSON.stringify({
          itemsList: updatedItems,
        }),
      );
    } catch (error: any) {
      if (error.response && error.response.data) {
        setItemErrors(error.response.data);
      } else {
        alert("Failed to submit Item");
        console.error("Item submission failed:", error);
      }
    }
  };



  useEffect(() => {
    localStorage.removeItem("AllowExEdit");

    if (itemsList.length > 0) {
      bottomOrderRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [itemsList]);

  const handleUpdateItem = async (finalItem = item) => {
    if (!editingItemId) return;

    console.log("Editing ID:", editingItemId);
    console.log("Original Item State:", item);

    // ✅ Convert array → string for backend
   const payload = {
    ...finalItem,
    itemName: Array.isArray(finalItem.itemName)
      ? finalItem.itemName.join(", ")
      : finalItem.itemName,
  };

    console.log("Update Request Body:", JSON.stringify(payload, null, 2));

    try {
      const { data: updatedItemFromBackend } = await api.put(
        `/admin/updateItem/${editingItemId}`,
        payload, // ✅ send converted payload
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      console.log("Backend Response:", updatedItemFromBackend);

      const updatedItem: any = updatedItemFromBackend;

     const updatedItems = itemsList.map((o) =>
  o.loanId === editingItemId
    ? {
        ...o,                 // keep old fields
        ...updatedItem,        // backend updated fields
        ...payload,            // keep frontend sent fields
        itemName: payload.itemName,
      }
    : o,
);

      setItemsList(updatedItems);

      sessionStorage.setItem(
        "itemsState",
        JSON.stringify({ itemsList: updatedItems }),
      );

      handleClearitem();
      setIsEditing(false);
      setEditingItemId(null);

     alert(
  fromBillLoanDetails
    ? "Loan Item updated successfully, Don't forget to Generate Updated Bill"
    : "Loan Item updated successfully"
);
      if (fromBillLoanDetails && billLoanNumber) {
  localStorage.setItem("billLoanNumber", billLoanNumber);
  navigate("/admin/bill-loan-details", { replace: true });
}
    } catch (error: any) {
      console.error("Update Error:", error);

      if (error.response?.data) {
        console.log("Backend Validation Errors:", error.response.data);
        setItemErrors(error.response.data);
      } else {
        alert("Failed to update order");
      }
    }
  };
  const handleViewMore = (loanId: number) => {
    sessionStorage.removeItem("itemsState");
    localStorage.removeItem("from");
    // Save current state
    sessionStorage.setItem("itemsState", JSON.stringify({ itemsList }));
    localStorage.setItem("from", "LoanItems");

    navigate(`/admin/loanItem-details/${loanId}`, {
      replace: true,
      state: {
        loanCustomerId,
        from: "loanItems",
      },
    });
  };

  const handleBillLoanGenerate = () => {
    sessionStorage.removeItem("itemsState");
    localStorage.removeItem("checkEditLoanBill");

    sessionStorage.setItem(
      "itemsState",
      JSON.stringify({ itemsList, loanCustomerId }),
    );

    localStorage.setItem("checkEditLoanBill", "NoEdit");

    navigate("/admin/generate-loan-bill", {
      state: {
        fromBillLoanDetails: location.state?.fromBillLoanDetails || false,
        selectedItems: itemsList.map((item) => item.loanId),
        billLoanNumber:
          location.state?.billLoanNumber ||
          localStorage.getItem("billLoanNumber"),
      },
    });
  };

  useEffect(() => {
    if (fromBillLoanDetails && numericLoanId) {
      fetchItemDetails();
    }
  }, [location.key]);

  const fetchItemDetails = async (): Promise<void> => {
    try {
      if (!numericLoanId) return;

      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const response = await api.get<any>(
        `/admin/getLoanItemByLoanId/${numericLoanId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = response.data;

      setEditBillLoanDetails(
        localStorage.getItem("editBillFromBillLoanDetails"),
      );

      setItemsList([data]);
    } catch (err) {
      if (err instanceof Error) {
        console.error("Error fetching order:", err.message);
      } else {
        console.error("Unexpected error:", err);
      }
    }
  };

  useEffect(() => {
    const savedState = sessionStorage.getItem("itemsState");

    if (fromLoanCustomer || fromLoanCustomerDetails) {
      setItemsList([]);
      sessionStorage.removeItem("itemsState");
    } else if (showItemsList && savedState) {
      localStorage.removeItem("AllowExEdit");
      const { itemsList } = JSON.parse(savedState);
      setItemsList(itemsList || []);
    } else if (!showItemsList && savedState) {
      const { itemsList } = JSON.parse(savedState);
      setItemsList(itemsList || []);
    }
  }, [location.key]);

  const handleBackClick = () => {
    const loanFromState = location.state?.loanFrom;
    const loanFromLocal = localStorage.getItem("loanItemsFrom");
    const loanFrom = loanFromState || loanFromLocal;

    if (loanFrom === "BillLoanDetails") {
      // read from localStorage if state missing
     const billLoanNumber = fromBillLoanDetails
  ? location.state?.billLoanNumber || localStorage.getItem("billLoanNumber")
  : null;

      const loanCustomerId =
        location.state?.loanCustomerId ||
        localStorage.getItem("loanCustomerId");

      const loanId =
        location.state?.loanId || localStorage.getItem("billLoanLoanId");

      navigate("/admin/bill-loan-details", {
        replace: true,
        state: {
          billLoanNumber,
          loanCustomerId,
          loanId,
        },
      });
    } else if (loanFrom === "LoanPage") {
      navigate("/admin/Loan", { replace: true });
    } else {
      navigate("/admin");
    }
  };

  const handleItemDelete = async () => {};

  const hasNonBookingItems = itemsList.some(
  (itm) => !isBookingItem(itm.itemName)
);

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
              Loan Item
            </Typography>
          </Box>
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
          {Object.entries(item).map(([key, value]) => {
            // Hide Booking Gold Rate's separate grid cell.
// It will use the Rate Of Interest position instead.
if (
  key === "bookingGoldRate" &&
  !isBookingItem(item.itemName)
) {
  return null;
}


            // ✅ Hide due_interest_amount when adding new item
            if (key === "due_interest_amount" && !isEditing) {
              return null;
            }

            return (
              <Box key={key}>
                {key === "metal" ? (
                  <TextField
                    select
                    label="Metal"
                    value={item.metal}
                   onChange={(e) => {
  const selectedMetal = e.target.value;

  setItem((prev) => ({
    ...prev,
    metal: selectedMetal,
    itemName: [],
    bookingGoldRate: getBookingMetalRate(selectedMetal),
  }));

  setBookingRateAdjustment(0);
  setItemInputValue("");
  setItemErrors((prev) => ({ ...prev, itemName: "" }));
}}
                    
                    error={!!itemErrors.metal}
                    helperText={itemErrors.metal || ""}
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
                    <MenuItem value="Silver">Silver</MenuItem>
                    <MenuItem value="Gold">Gold</MenuItem>
                    <MenuItem value="22 Gold">22 Gold</MenuItem>
                    <MenuItem value="995 Silver">995 Silver</MenuItem>
                    <MenuItem value="24 Gold">24 Gold</MenuItem>
                    <MenuItem value="999 Silver">999 Silver</MenuItem>
                  </TextField>
                ) : key === "deliveryStatus" ? (
                  <TextField
                    select
                    label="Delivery Status"
                    value={item.deliveryStatus}
                    onChange={(e) =>
                      setItem({
                        ...item,
                        deliveryStatus: e.target.value,
                      })
                    }
                    error={!!itemErrors.deliveryStatus}
                    helperText={itemErrors.deliveryStatus || ""}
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
          
                ) : key === "itemStatus" ? (
                  <TextField
                    select
                    label="Item Status"
                    value={item.itemStatus}
                    onChange={(e) =>
                      setItem({
                        ...item,
                        itemStatus: e.target.value,
                      })
                    }
                    error={!!itemErrors.itemStatus}
                    helperText={itemErrors.itemStatus || ""}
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
                      <em>Select Item Status</em>
                    </MenuItem>
                    <MenuItem value="Packed">Packed</MenuItem>
                    <MenuItem value="Not Packed">Not Packed</MenuItem>
                  </TextField>
                ) : key === "paymentMethod1" ? (
                  <TextField
                    select
                    label="Payment Method"
                    disabled={isEditing && hasBillNo}
                    value={item.paymentMethod1}
                    onChange={(e) =>
                      setItem({
                        ...item,
                        paymentMethod1: e.target.value,
                      })
                    }
                    error={!!itemErrors.paymentMethod1}
                    helperText={itemErrors.paymentMethod1 || ""}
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
                      <em>Select Payment Method</em>
                    </MenuItem>
                    <MenuItem value="Phone Pay">Phone Pay</MenuItem>
                    <MenuItem value="Cash">Cash</MenuItem>
                  </TextField>
                ) : key === "paymentMethod2" ? (
                  <TextField
                    select
                    label="Payment Method"
                    disabled={isEditing && hasBillNo}
                    value={item.paymentMethod2}
                    onChange={(e) =>
                      setItem({
                        ...item,
                        paymentMethod2: e.target.value,
                      })
                    }
                    error={!!itemErrors.paymentMethod2}
                    helperText={itemErrors.paymentMethod2 || ""}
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
                      <em>Select Payment Method</em>
                    </MenuItem>
                    <MenuItem value="Phone Pay">Phone Pay</MenuItem>
                    <MenuItem value="Cash">Cash</MenuItem>
                  </TextField>
                          


) : key === "rate_of_interest" ? (
  <TextField
    {...thickTextFieldProps}
    label="Interest Rate (%)"
    type="text"
    value={interestRateInput}
    placeholder="Enter interest rate"
    onChange={(e) => {
      const value = e.target.value;

      // Allow negative and positive decimal values
      if (/^-?\d*\.?\d*$/.test(value)) {
        setInterestRateInput(value);

        // Update numeric item value only when input is complete
        if (
          value !== "" &&
          value !== "-" &&
          value !== "." &&
          value !== "-."
        ) {
          setItem((prev) => ({
            ...prev,
            rate_of_interest: Number(value),
          }));
        } else if (value === "") {
          setItem((prev) => ({
            ...prev,
            rate_of_interest: 0,
          }));
        }
      }
    }}
    fullWidth
  />
) : key === "bookingGoldRate" ? (
  <Box>
    <TextField
      {...thickTextFieldProps}
      label="Booking Gold / Silver Rate (₹/10 gram)"
      type="number"
      value={item.bookingGoldRate === 0 ? "" : item.bookingGoldRate}
      onChange={(e) => {
  const newRate = e.target.value === "" ? 0 : Number(e.target.value);

  setBookingRateAdjustment(0);

  setItem((prev) => ({
    ...prev,
    bookingGoldRate: newRate,
    total_amount: calculateBookingTotal(
      prev.gross_weight,
      newRate
    ),
  }));
}}
      inputProps={{ min: 0, step: "0.01" }}
      fullWidth
    />

   
<Box display="flex" gap={1} mt={1} flexWrap="wrap">
  {[500, 700, 1000].map((adjustment) => (
    <Button
      key={adjustment}
      size="small"
      variant={
        bookingRateAdjustment === adjustment
          ? "contained"
          : "outlined"
      }
      color="success"
      onClick={() => {
        setBookingRateAdjustment(adjustment);

        setItem((prev) => {
          const newRate =
            getBookingMetalRate(prev.metal) + adjustment;

          return {
            ...prev,
            bookingGoldRate: newRate,
            total_amount: calculateBookingTotal(
              prev.gross_weight,
              newRate
            ),
          };
        });
      }}
    >
      +{adjustment.toLocaleString("en-IN")}
    </Button>
  ))}
</Box>


    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ display: "block", mt: 0.5 }}
    >
      Base rate: ₹{getBookingMetalRate(item.metal).toLocaleString("en-IN")}
      /gram
    </Typography>
  </Box>
) : key === "itemName" ? (

                  <Autocomplete
  multiple
  freeSolo
  options={itemOptions}
  value={item.itemName}
   inputValue={itemInputValue}
  onInputChange={(_, newInputValue) => {
    setItemInputValue(capitalizeWords(newInputValue));
  }}
  disableCloseOnSelect
  filterSelectedOptions
  onChange={(_, newValue) => {
    const formattedValues = newValue
      .map((value) => capitalizeWords(String(value).trim()))
      .filter(Boolean);

 setItem((prev) => {
  const booking = isBookingItem(formattedValues);

  return {
    ...prev,
    itemName: formattedValues,
    bookingGoldRate: booking
      ? prev.bookingGoldRate || getBookingMetalRate(prev.metal)
      : 0,
    ...(booking ? { deliveryStatus: "Pending" } : {}),
  };
});

setBookingRateAdjustment(0);

    if (itemErrors.itemName) {
      setItemErrors((prev) => ({
        ...prev,
        itemName: "",
      }));
    }
  }}
  renderOption={(props, option, { selected }) => (
    <li {...props}>
      <Checkbox checked={selected} />
      <ListItemText primary={option} />
    </li>
  )}
  renderInput={(params) => (
    <TextField
      {...params}
      label="Item Name"
      placeholder={
        item.metal ? "Search or type new item..." : "Select metal first"
      }
      error={!!itemErrors.itemName}
      helperText={
        itemErrors.itemName ||
        "Select multiple items or type new item and press Enter"
      }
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
                      typeof value === "number" && value === 0
                        ? "" // show empty instead of 0
                        : value
                    }
                    error={!!itemErrors[key]}
                    helperText={itemErrors[key] || ""}
                    onChange={(e) => {
                      const newValue =
                        typeof value === "number"
                          ? e.target.value === "" // allow clearing
                            ? 0
                            : Number(e.target.value)
                          : e.target.value;

                   setItem((prev) => {
  const updatedOrder = { ...prev, [key]: newValue };

  if (
    key === "gross_weight" &&
    isBookingItem(prev.itemName)
  ) {
    updatedOrder.total_amount = calculateBookingTotal(
      newValue,
      prev.bookingGoldRate
    );
  }

  return updatedOrder;
});

                      if (itemErrors[key]) {
                        setItemErrors((prev) => ({ ...prev, [key]: "" }));
                      }
                    }}
disabled={
  isEditing && hasBillNo && lockAfterBillFields.includes(key)
}                  />
                )}
              </Box>
            );
          })}
        </Box>

        <Box display="flex" justifyContent="flex-end" mt={4} gap={2}>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleClearitem}
          >
            Clear
          </Button>
          <Button
            variant="contained"
    onClick={async () => {
  window.scrollBy({ top: window.innerHeight, behavior: "smooth" });

  const finalNames = getFinalItemNames();

  if (finalNames.length === 0) {
    setItemErrors((prev) => ({
      ...prev,
      itemName: "Please select or enter item name",
    }));
    return;
  }

  await saveNewItemNamesIfNeeded(finalNames);

  const finalItem = {
    ...item,
    itemName: finalNames,
  };
  // Booking interest rate must be negative
if (
  isBookingItem(finalNames) &&
  Number(interestRateInput) >= 0
) {
  alert(
    "Please enter Interest Rate in negative digits. Example: -0.5"
  );
  return;
}
  if (
  interestRateInput === "-" ||
  interestRateInput === "." ||
  interestRateInput === "-."
) {
  alert("Please enter a valid Interest Rate.");
  return;
}

  setItem(finalItem);
  setItemInputValue("");

  if (isEditing) {
    handleUpdateItem(finalItem);
  } else {
    handleItemSubmit(finalItem);
  }
}}
          >
            {isEditing ? "Update" : "Submit"}
          </Button>
        </Box>
      </Paper>

      {itemsList.length > 0 && (
        <Paper
          elevation={4}
          className="p-6 mt-6 rounded-3xl bg-white/75 backdrop-blur-lg border border-[#d0b3ff] shadow-[0_10px_30px_rgba(136,71,255,0.3)]"
        >
          <h3 className=" text-3xl font-bold mb-10 text-blue-600">
            Item Summary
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
                  <th className="border px-3 py-2">Loan ID</th>
                  <th className="border px-3 py-2">Item</th>
                  <th className="border px-3 py-2">Metal</th>
                  <th className="border px-3 py-2">G W</th>
                  <th className="border px-3 py-2">Total</th>
                  <th className="border px-3 py-2">Due</th>
                  <th className="border px-3 py-2 ">R O Interest</th>
                  {hasNonBookingItems && (
  <th className="border px-3 py-2">Due Interest</th>
)}
                  <th className="border px-3 py-2">Pay</th>
                  <th className="border px-3 py-2">Accrued Benefit</th>
<th className="border px-3 py-2">Paid Benefit</th>
                  <th className="border px-3 py-2">View</th>
                  <th className="border px-3 py-2">Edit</th>
                  <th className="border px-3 py-2">Delete</th>
                </tr>
              </thead>

              <TableBody>
                {itemsList.map((itm) => (
                  <TableRow key={itm.loanId}>
                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.loanId}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.itemName}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.metal}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.gross_weight}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.total_amount}
                      </div>
                    </TableCell>

                    <TableCell
                      className={`border px-3 py-2  text-center ${
                        itm.dueAmount !== 0 ? "text-red-600 font-semibold" : ""
                      }`}
                    >
                      <div className="flex justify-center items-center">
                        {formatMoney(itm.due_amount)}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.rate_of_interest}
                      </div>
                    </TableCell>

                    {hasNonBookingItems && (
  <TableCell
    className="border px-3 py-2 text-center"
    sx={{ fontSize: "0.95rem" }}
  >
    {isBookingItem(itm.itemName)
      ? "-"
      : formatMoney(itm.due_interest_amount ?? 0)}
  </TableCell>
)}

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {asNumber(itm.due_amount) !== 0 ||
  asNumber(itm.due_interest_amount) !== 0 ||
  isBookingItem(itm.itemName) ? (
                          <IconButton
                            size="medium"
                            sx={{
                              color: "#4CAF50", // solid green background
                              "&:hover": { backgroundColor: "#E0E0E0" },
                            }}
             onClick={() => {
  setSelectedItemId(itm.loanId);
  setPayAmount("");
  setPayMethod("");
  setBookingGoldWeight("");
  setBookingGoldRate("");
  setBookingDepositDate(new Date().toLocaleDateString("en-CA"));

  setPayType(
    isBookingItem(itm.itemName)
      ? "Paying Booking Benefit"
      : ""
  );

  setPayDialogOpen(true);
}}
                          >
                            <CurrencyRupeeIcon fontSize="medium" />
                          </IconButton>
                        ) : (
                          "-"
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="border px-3 py-2 text-center">
  {isBookingItem(itm.itemName)
    ? formatMoney(itm.bookingBenefitAccrued ?? 0)
    : "-"}
</TableCell>

<TableCell className="border px-3 py-2 text-center">
  {isBookingItem(itm.itemName)
    ? formatMoney(itm.bookingBenefitPaid ?? 0)
    : "-"}
</TableCell>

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
                          onClick={() => handleViewMore(itm.loanId)}
                        >
                          <VisibilityIcon fontSize="medium" />
                        </IconButton>
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.deliveryStatus === "Canceled" ? (
                          <>-</>
                        ) : (
                          <IconButton
                            size="small"
                            color="warning"
                            sx={{
                              "&:hover": { backgroundColor: "#E0E0E0" },
                            }}
                            onClick={() => {
                              console.log("EDIT ITEM", itm);
                              setItem({
                                metal: itm.metal || "",
                                itemName: itm.itemName
                                  ? itm.itemName
                                      .split(",")
                                      .map((name: string) => name.trim())
                                  : [],
                                gross_weight: itm.gross_weight || 0,
                                net_weight: itm.net_weight || 0,
                               rate_of_interest: itm.rate_of_interest || 0,
bookingGoldRate: itm.bookingGoldRate ?? itm.booking_gold_rate ?? 0,
                                total_amount: itm.total_amount || 0,
                                total_amount1: itm.total_amount1 ?? itm.totalAmount1 ?? 0,
paymentMethod1: itm.paymentMethod1 ?? itm.payment_method1 ?? "",
total_amount2: itm.total_amount2 ?? itm.totalAmount2 ?? 0,
paymentMethod2: itm.paymentMethod2 ?? itm.payment_method2 ?? "",
                                due_interest_amount:
                                  itm.due_interest_amount || 0,
                                deliveryStatus:
                                  itm.deliveryStatus ||
                                  itm.delivery_status ||
                                  "",
                                itemStatus:
                                  itm.itemStatus || itm.item_status || "",
                              });
setInterestRateInput(
  itm.rate_of_interest != null
    ? String(itm.rate_of_interest)
    : ""
);
                              setIsEditing(true);
                              setEditingItemId(itm.loanId); // still keep the orderId in a separate state
                              setItemInputValue("");
                              setItemErrors({});
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        )}
                      </div>
                    </TableCell>

                    <TableCell
                      className="border px-3 py-2 text-center"
                      sx={{ fontSize: "0.95rem" }}
                    >
                      <div className="flex justify-center items-center">
                        {itm.deliveryStatus === "Canceled" ? (
                          <CheckCircleIcon color="success" />
                        ) : editBillLoanDetails === "editBill" ? (
                          "-"
                        ) : (
                          <IconButton
                            size="small"
                            sx={{
                              color: "#A0522D",
                              "&:hover": { backgroundColor: "#E0E0E0" },
                            }}
                            onClick={() => handleClickItemOpen(itm.loanId)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                <Dialog open={itemOpen} onClose={handleItemClose}>
                  <DialogTitle>Confirm Deletion</DialogTitle>
                  <DialogContent>
                    <DialogContentText>
                      Are you sure you want to delete this order item with ID:
                      {selectItemId}
                      <strong>{selectedItemId}</strong>?
                    </DialogContentText>
                  </DialogContent>
                  <DialogActions>
                    <Button onClick={handleItemClose} color="primary">
                      No
                    </Button>
                    <Button onClick={handleItemDelete} color="error" autoFocus>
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

      <Box display="flex" justifyContent="flex-end" mt={3}>
        {!fromBillLoanDetails && (
          <Button
            variant="contained"
            color="primary"
            onClick={handleBillLoanGenerate}
            sx={{
              position: "relative",
              overflow: "hidden",
              color: "#fff",
              fontWeight: "bold",
              textTransform: "none",
              borderRadius: "8px",
            }}
          >
            Loan Bill Generate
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

      <Dialog open={payDialogOpen} onClose={() => setPayDialogOpen(false)}>
        <DialogTitle>Enter Payment Amount</DialogTitle>
        <DialogContent>
          <Box
            display="flex"
            flexDirection="column"
            gap={3} // ✅ space between inputs
          >
            <TextField
              select
              label="Payment Type"
              value={payType}
              onChange={(e) => setPayType(e.target.value)}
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
  <em>Select Payment Type</em>
</MenuItem>

{selectedIsBooking ? (
  <>
    <MenuItem value="Adding Principle">
      Add Booking Deposit
    </MenuItem>
    <MenuItem value="Paying Booking Benefit">
      Pay Booking Benefit
    </MenuItem>
  </>
) : (
  <>
    <MenuItem value="Paying Principle">Paying Principle</MenuItem>
    <MenuItem value="Adding Principle">Adding Principle</MenuItem>
    <MenuItem value="Paying Interest">Paying Interest</MenuItem>
  </>
)}



 </TextField>

 {selectedIsBooking && payType === "Adding Principle" && (
  <>
    <TextField
      label="Additional Gold Weight (grams)"
      type="number"
      value={bookingGoldWeight}
      onChange={(e) => setBookingGoldWeight(e.target.value)}
      inputProps={{ min: 0, step: "0.001" }}
      fullWidth
      required
    />

    <TextField
      label="Gold Rate (₹/gram)"
      type="number"
      value={bookingGoldRate}
      onChange={(e) => setBookingGoldRate(e.target.value)}
      inputProps={{ min: 0, step: "0.01" }}
      fullWidth
      required
    />

    <TextField
      label="Deposit Date"
      type="date"
      value={bookingDepositDate}
      onChange={(e) => setBookingDepositDate(e.target.value)}
      InputLabelProps={{ shrink: true }}
      inputProps={{
        max: new Date().toLocaleDateString("en-CA"),
      }}
      fullWidth
      required
    />
  </>
)}


            <TextField
              select
              label="Payment Method"
              value={payMethod}
              disabled={isEditing && hasBillNo}
              onChange={(e) => setPayMethod(e.target.value)}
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
                <em>Select Payment Method</em>
              </MenuItem>
              <MenuItem value="Phone Pay">Phone Pay</MenuItem>
              <MenuItem value="Cash">Cash</MenuItem>
            </TextField>

            <TextField
              autoFocus
              margin="dense"
              label="Amount"
              type="number"
              fullWidth
              inputProps={{
                step: "any",
                onKeyDown: (e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                  }
                },
              }}
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPayDialogOpen(false)} color="secondary">
            Cancel
          </Button>
          <Button
      onClick={async () => {
  if (!selectedItemId || !payAmount) {
    alert("Please enter the amount.");
    return;
  }

  const amount = Number(payAmount);

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Enter a valid amount greater than zero.");
    return;
  }

  if (!payMethod) {
    alert("Please select a payment method.");
    return;
  }

  if (!payType) {
    alert("Please select a payment type.");
    return;
  }

  try {
    if (selectedIsBooking) {
      // =====================================
      // BOOKING: ADD NEW DEPOSIT
      // =====================================
      if (payType === "Adding Principle") {
        const goldWeight = Number(bookingGoldWeight);
        const goldRate = Number(bookingGoldRate);

        if (!Number.isFinite(goldWeight) || goldWeight <= 0) {
          alert("Enter a valid additional gold weight.");
          return;
        }

        if (!Number.isFinite(goldRate) || goldRate <= 0) {
          alert("Enter a valid gold rate.");
          return;
        }

        if (!bookingDepositDate) {
          alert("Select the deposit date.");
          return;
        }

        if (bookingDepositDate > new Date().toLocaleDateString("en-CA")) {
          alert("Deposit date cannot be in the future.");
          return;
        }

        await api.post(
          `/admin/booking/${selectedItemId}/deposit`,
          {
            amount,
            goldWeight,
            goldRate,
            depositDate: bookingDepositDate,
            paymentMethod: payMethod,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }

      // =====================================
      // BOOKING: PAY ACCRUED BENEFIT
      // =====================================
      else if (payType === "Paying Booking Benefit") {
        const accruedBenefit = Number(
          selectedLoanItem?.bookingBenefitAccrued ?? 0
        );

        if (amount > accruedBenefit) {
          alert("Payment cannot exceed accrued Booking benefit.");
          return;
        }

        await api.post(
          `/admin/loanTransaction/${selectedItemId}/${payMethod}/${payType}/${payAmount}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      } else {
        alert("Invalid Booking payment type.");
        return;
      }
    } else {
      // =====================================
      // NORMAL LOAN: EXISTING PAYMENT FLOW
      // =====================================
      if (!validateFullPrincipalPayment()) {
        return;
      }

      await api.post(
        `/admin/loanTransaction/${selectedItemId}/${payMethod}/${payType}/${payAmount}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    }

    // Refresh selected item after successful transaction
    const response = await api.get(
      `/admin/getLoanItemByLoanId/${selectedItemId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const updatedItems = itemsList.map((o) =>
      o.loanId === selectedItemId ? response.data : o
    );

    setItemsList(updatedItems);

    sessionStorage.setItem(
      "itemsState",
      JSON.stringify({ itemsList: updatedItems })
    );

    setPayDialogOpen(false);
    setPayAmount("");
    setPayMethod("");
    setPayType("");
    setBookingGoldWeight("");
    setBookingGoldRate("");
    setBookingDepositDate(new Date().toLocaleDateString("en-CA"));

  } catch (err: any) {
    console.error("Booking/loan payment failed:", err);

    alert(
      err.response?.data?.message ||
      err.response?.data ||
      "Payment failed. Please check the server response."
    );
  }
}}
            color="primary"
            variant="contained"
          >
            Pay Now
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LoanItems;
