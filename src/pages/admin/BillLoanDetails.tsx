
import React, { useEffect, useState, useRef } from "react";
import {
  TextField,
  Table,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  IconButton,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import api from "@/services/api"; // ← import your api.ts
import VisibilityIcon from "@mui/icons-material/Visibility";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import { Box } from "@mui/system";
import SignatureCanvas from "./SignatureCanvas";

interface selectedItems {
  loanId: number;
  loanDate: string;
  itemName: string;
  metal: string;
  gross_weight: number;
  total_amount: number;
  paid_amount: number;
  deliveryStatus: string;
  due_amount: number;
  paid_interest_amount: number;
  due_interest_amount: number;
  active_month_count: number;
  rate_of_interest: number;
version: number;

bookingBenefitAccrued?: number;
bookingBenefitPaid?: number;
net_weight?: number;
itemStatus?: string;
}

export interface LoanCustomer {
  customerLoanId: number;
  loanBillNumber: string;
  name: string;
  village: string;
  phoneNumber: string;
  emailId: string;
  aadharCard: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paidInterestAmount: number;
  dueInterestAmount: number;
  version: number;
  selectedItems: selectedItems[]; // <== Ensure this line exists
}

export interface Signature {
  id: number;
  loanBillId: number;
  loanBillNumber: string;
  signatureType: string; // START or END
  signatureData: string; // base64 string
  signedAt: string;
}

export interface LoanBillResponse {
  loanBill: LoanCustomer;
  signatures: Signature[];
}

const BillLoanDetails: React.FC = () => {
  const navigate = useNavigate();
  const [loanCustomer, setLoanCustomer] = useState<LoanCustomer | null>(null);
  const [items, setItems] = useState<selectedItems[]>([]);
  const token = localStorage.getItem("token");
  const billLoanNumber = localStorage.getItem("billLoanNumber");
  const [loanCustomerId, setLoanCustomerId] = useState<number | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [confirmAddingOpen, setConfirmAddingOpen] = useState(false);
  const [confirmPaymentOpen, setConfirmPaymentOpen] = useState(false);
const [paymentSaving, setPaymentSaving] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("");
  const [payType, setPayType] = useState("");
  const [signDialogOpen, setSignDialogOpen] = useState(false);
  const [signType, setSignType] = useState(""); // start or end
  const [selectedBillNo, setSelectedBillNo] = useState("");

  const signPad = useRef<any>(null);
  const [startSignature, setStartSignature] = useState<string | null>(null);
  const [endSignature, setEndSignature] = useState<string | null>(null);
const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
const [bookingWeight, setBookingWeight] = useState("");
const [bookingRate, setBookingRate] = useState("");
const [bookingPaymentMethod, setBookingPaymentMethod] = useState("");
const [bookingDescription, setBookingDescription] = useState("");
const [bookingSaving, setBookingSaving] = useState(false);
  const checkBackFrom = localStorage.getItem("checkBackFrom");
  const [bookingOriginalRate, setBookingOriginalRate] = useState("");
const [payDescription, setPayDescription] = useState("");
  const handleBackClick = () => {
    if (checkBackFrom === "billLoanNumber" || checkBackFrom === "Loan") {
      navigate("/admin/Loan");
    } else if (checkBackFrom === "DashBoard") {
      navigate("/admin/dashboard");
    } else {
      navigate("/admin/bill-loan-data");
    }
  };

  useEffect(() => {
    fetchLoanCustomerDetails();
  }, []);

  const fetchLoanCustomerDetails = async () => {
    localStorage.removeItem("checkEditLoanBill");
    localStorage.removeItem("loanItemsFrom");

    try {
      const res = await api.get(
        `/admin/getDataByLoanBillNumber/${billLoanNumber}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = res.data as LoanBillResponse;

      // Extract loan bill
      const loanBill = data.loanBill;

      // Extract signatures
      const signatures = data.signatures;

      // Set Start & End signatures
      signatures.forEach((sign) => {
        if (sign.signatureType === "START") {
          setStartSignature(sign.signatureData);
        }
        if (sign.signatureType === "END") {
          setEndSignature(sign.signatureData);
        }
      });

      // Validate
      if (!loanBill || !loanBill.customerLoanId) {
        navigate("/admin/Loan", {
          replace: true,
          state: {
            errorMessage: `No data found for Bill Number: ${billLoanNumber}`,
          },
        });
        return;
      }

      // Clear old data
      sessionStorage.removeItem("loanCustomer");
      sessionStorage.removeItem("items");
      sessionStorage.removeItem("billingLoanFrom");

      // Set state
      setLoanCustomerId(loanBill.customerLoanId);
      setLoanCustomer(loanBill);
      setItems(loanBill.selectedItems || []);

      // Store in session
      sessionStorage.setItem("loanCustomer", JSON.stringify(loanBill));
      sessionStorage.setItem(
        "items",
        JSON.stringify(loanBill.selectedItems || []),
      );
    } catch (err) {
      console.error("Error fetching bill details:", err);
      navigate("/admin/Loan", {
        replace: true,
        state: {
          errorMessage: `No data found for Bill Number: ${billLoanNumber}`,
        },
      });
    }
  };

  useEffect(() => {
    if (signDialogOpen) {
      document.body.style.overflow = "hidden"; // lock scroll
    } else {
      document.body.style.overflow = "auto"; // unlock scroll
    }
  }, [signDialogOpen]);

  const formatDate = (isoString: string) => {
    if (!isoString) return "-";
    return new Date(isoString).toLocaleString("en-IN", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const handleViewMore = (loanId: number) => {
    sessionStorage.removeItem("itemsState");
    localStorage.removeItem("from");
    sessionStorage.setItem("itemsState", JSON.stringify({ items }));
    localStorage.setItem("from", "BillLoanDetails");

    // Navigate to order details
    navigate(`/admin/loanItem-details/${loanId}`, {
      replace: true,
      state: { from: "BillLoanDetails" },
    });
  };

  const handleEditItem = (loanId: number) => {
    localStorage.removeItem("loanItemsFrom");

    localStorage.removeItem("editBillFromBillLoanDetails");
    if (!loanId) {
      console.error("❌ editingItemId is missing before navigation");
      return;
    }

    console.log("✅ Navigating to Orders page with  Item Id:", loanId);

    localStorage.setItem("editBillFromBillLoanDetails", "editBill");

    localStorage.removeItem("billLoanNumber");
    localStorage.removeItem("loanCustomerId");

    localStorage.setItem("billLoanNumber", billLoanNumber ?? "");
    localStorage.setItem(
      "loanCustomerId",
      (loanCustomer?.customerLoanId ?? "").toString(),
    );
    navigate("/admin/loanItems", {
      replace: true,
      state: {
        loanFrom: "BillLoanDetails",
        fromBillLoanDetails: true,
        billLoanNumber: billLoanNumber,
        loanCustomerId: loanCustomer?.customerLoanId,
        loanId: loanId,
      },
    });

    localStorage.setItem("loanItemsFrom", "BillLoanDetails");
  };

  const asNumber = (v: string | number | null | undefined): number =>
    v == null || v === "" ? 0 : Number(v);


const isBookingItem = (itemName?: string) =>
  String(itemName || "")
    .split(",")
    .some((name) => name.trim().toLowerCase() === "booking");

  const selectedLoanItem = items.find(
  (item) => item.loanId === selectedItemId
);

const additionalPrincipal = Number(payAmount);
const paymentAmount = Number(payAmount);

const currentPrincipalPaid = asNumber(selectedLoanItem?.paid_amount);
const currentPrincipalDue = asNumber(selectedLoanItem?.due_amount);

const currentInterestPaid = asNumber(
  selectedLoanItem?.paid_interest_amount
);

const currentInterestDue = asNumber(
  selectedLoanItem?.due_interest_amount
);

const isBookingPrincipalPayment =
  payType === "Paying Booking Principal";

const isNormalPrincipalPayment =
  payType === "Paying Principle";

const newPrincipalPaid =
  isNormalPrincipalPayment || isBookingPrincipalPayment
    ? currentPrincipalPaid + paymentAmount
    : currentPrincipalPaid;

const newPrincipalDue =
  isNormalPrincipalPayment || isBookingPrincipalPayment
    ? currentPrincipalDue - paymentAmount
    : currentPrincipalDue;

const newInterestPaid =
  payType === "Paying Interest"
    ? currentInterestPaid + paymentAmount
    : currentInterestPaid;

const newInterestDue =
  payType === "Paying Interest"
    ? currentInterestDue - paymentAmount
    : currentInterestDue;

const loanInterestRate = selectedLoanItem?.rate_of_interest;

const additionalInterest = isBookingItem(selectedLoanItem?.itemName)
  ? 0
  : loanInterestRate != null &&
      Number.isFinite(loanInterestRate) &&
      Number.isFinite(additionalPrincipal)
    ? Math.round(additionalPrincipal * loanInterestRate / 100)
    : 0;

const money = (value: number) =>
  value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });



  const formatMoney = (v: string | number | null | undefined): string =>
    asNumber(v).toLocaleString("en-IN", {
      maximumFractionDigits: 0, // no decimals
    });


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

const bookingAmount =
  (Number(bookingWeight) * Number(bookingRate)) / 10;

const openBookingDialog = (item: selectedItems) => {
  setSelectedItemId(item.loanId);

 const currentRate = getBookingMetalRate(item.metal);

if (currentRate <= 0) {
  alert("Current metal rate is unavailable. Please check metal rates.");
  return;
}

setBookingOriginalRate(currentRate.toString());
setBookingRate(currentRate.toString());
setBookingWeight("");
setBookingPaymentMethod("");
setBookingDescription("");
setBookingDialogOpen(true);
};

const saveBookingDeposit = async () => {
  if (!selectedItemId || bookingSaving) return;

  const weight = Number(bookingWeight);
  const rate = Number(bookingRate);
  const amount = (weight * rate) / 10;

  if (!Number.isFinite(weight) || weight <= 0) {
    alert("Enter a valid weight.");
    return;
  }

  if (!Number.isFinite(rate) || rate <= 0) {
    alert("Enter a valid metal rate.");
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Calculated amount is invalid.");
    return;
  }

  if (!bookingPaymentMethod) {
    alert("Select payment method.");
    return;
  }

  setBookingSaving(true);

  try {
    await api.post(
      `/admin/booking/${selectedItemId}/deposit`,
      {
        amount: Number(amount.toFixed(2)),
        goldWeight: weight,
        goldRate: rate,
        paymentMethod: bookingPaymentMethod,
        description: bookingDescription,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    await fetchLoanCustomerDetails();

    setBookingDialogOpen(false);
    setBookingWeight("");
    setBookingRate("");
    setBookingPaymentMethod("");
    setBookingDescription("");

    alert("Booking deposit saved successfully.");

  } catch (error: any) {
    console.error("Booking deposit failed:", error);

    alert(
      error.response?.data?.message ||
      "Failed to save Booking deposit."
    );
  } finally {
    setBookingSaving(false);
  }
};

    const formatBenefit = (value: number | null | undefined): string =>
  `₹${Number(value ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  })}`;


const validateFullPrincipalPayment = (): boolean => {
  if (payType !== "Paying Principle") {
    return true;
  }

  if (!selectedLoanItem) {
    alert("Loan item details not found.");
    return false;
  }

  const enteredAmount = Number(payAmount);
  const principalDue = asNumber(selectedLoanItem.due_amount);

  // Partial principal payment: allow normally
  const isFullPrincipalPayment =
    Math.abs(enteredAmount - principalDue) < 0.01;

  if (!isFullPrincipalPayment) {
    return true;
  }

  // Full principal payment: validate both conditions
  const interestDue = asNumber(
    selectedLoanItem.due_interest_amount
  );

  const deliveryStatus = String(
    selectedLoanItem.deliveryStatus || ""
  ).trim().toLowerCase();

  const errors: string[] = [];

  if (interestDue > 0.005) {
    errors.push(
      `Outstanding interest amount is ₹${interestDue}. Please clear the interest first.`
    );
  }

  if (deliveryStatus !== "delivered") {
    errors.push(
      `Loan item delivery status is "${selectedLoanItem.deliveryStatus}". Please deliver the item first.`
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



  
const submitLoanPayment = async () => {
  if (!selectedItemId || paymentSaving) return;

  if (
  payType === "Paying Booking Benefit" &&
  (!selectedLoanItem || !isBookingItem(selectedLoanItem.itemName))
) {
  alert("Booking benefit payment is allowed only for Booking items.");
  return;
}

  // Final validation before API request
  if (!validateFullPrincipalPayment()) {
    return;
  }

  setPaymentSaving(true);

  try {
    const url =
      `/admin/loanTransaction/${selectedItemId}/` +
      `${encodeURIComponent(payMethod)}/` +
      `${encodeURIComponent(payType)}/` +
      `${encodeURIComponent(payAmount)}`;

    await api.post(
      url,
      { description: payDescription },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Reload updated balances from backend.
    await fetchLoanCustomerDetails();

    setPayDialogOpen(false);
setConfirmAddingOpen(false);
setConfirmPaymentOpen(false);

    setPayAmount("");
    setPayMethod("");
    setPayType("");
    setPayDescription("");

    alert("Loan payment saved successfully");
  } catch (err: any) {
    console.error("Payment failed:", err);

    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      "Unable to save loan payment";

    alert(
      typeof message === "string"
        ? message
        : "Unable to save loan payment"
    );
  } finally {
    setPaymentSaving(false);
  }
};

if (!loanCustomer) return null;



const hasBookingItems = items.some((item) =>
  isBookingItem(item.itemName)
);

const hasNonBookingItems = items.some(
  (item) => !isBookingItem(item.itemName)
);

const isBookingOnlyBill =
  items.length > 0 && hasBookingItems && !hasNonBookingItems;

const bookingAccruedBenefit = items.reduce(
  (sum, item) =>
    sum + (isBookingItem(item.itemName)
      ? Number(item.bookingBenefitAccrued || 0)
      : 0),
  0
);

const bookingPaidBenefit = items.reduce(
  (sum, item) =>
    sum + (isBookingItem(item.itemName)
      ? Number(item.bookingBenefitPaid || 0)
      : 0),
  0
);


const formatLoanAge = (loanDate: string | null | undefined): string => {
  if (!loanDate) return "-";

  const start = new Date(loanDate);
  if (Number.isNaN(start.getTime())) return "-";

  const now = new Date();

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

  if (months > 0 && days > 0) return `${months} months + ${days} days`;
  if (months > 0) return `${months} months`;
  return `${days} days`;
};

const openBenefitPayment = (item: selectedItems) => {
  setSelectedItemId(item.loanId);
  setPayAmount("");
  setPayMethod("");
  setPayDescription("");
  setPayType("Paying Booking Benefit");
  setPayDialogOpen(true);
};

  return (
    <div>
      <div className="mt-10 flex flex-col items-center justify-center">
        <div
          className="w-full max-w-4xl rounded-2xl shadow-xl p-4 md:p-6"
          style={{
            background: "linear-gradient(135deg, #1e293b, #0f172a)", // dark gradient
            color: "#fff",
          }}
        >
          {/* Header */}
          <div className="flex items-center mb-6">
            <IconButton
              onClick={handleBackClick}
              sx={{
                backgroundColor: "rgba(255,255,255,0.1)",
                color: "#fbbf24",
                "&:hover": { backgroundColor: "rgba(255,255,255,0.25)" },
              }}
            >
              <ArrowBackIcon />
            </IconButton>

            <h2 className="text-2xl font-bold text-amber-300 ml-2">
              Loan Bill Details
            </h2>

            {/* ✅ Generate Bill Button (top right) */}
            <div className="ml-auto">
              <Button
                variant="contained"
                sx={{
                  background: "linear-gradient(135deg, #f59e0b, #ef4444)", // orange-red
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: "600",
                  boxShadow: "0 8px 20px rgba(239,68,68,0.35)",
                  px: 3,
                  py: 1,
                  "&:hover": {
                    background: "linear-gradient(135deg, #ef4444, #f59e0b)",
                  },
                }}
                onClick={() => {
                  sessionStorage.removeItem("itemsState");
                  sessionStorage.setItem(
                    "itemsState",
                    JSON.stringify({ items, loanCustomerId }),
                  );
                  sessionStorage.setItem("billingLoanFrom", "BillLoanDetails");
                  console.log("Ids :" + items.map((item) => item.loanId));

                  localStorage.setItem("checkEditLoanBill", "YesEdit");

                  navigate("/admin/generate-loan-bill", {
                    replace: true,
                    state: {
                      selectedItems: items.map((item) => item.loanId),
                      billingLoanFrom: "BillLoanDetails",
                      billLoanNumber: billLoanNumber,
                    },
                  });
                }}
              >
                Generate Bill
              </Button>
            </div>
          </div>

          {/* Grid Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left column */}
            <div className="space-y-4 pr-0 md:pr-4 border-r-0 md:border-r border-white/20">
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Bill Number:</span>
                <span className="text-emerald-300 font-semibold">
                  {loanCustomer?.loanBillNumber}
                </span>
              </p>

              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Name:</span>
                <span className="text-purple-300 font-semibold">
                  {loanCustomer?.name}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Village:</span>
                <span className="text-indigo-300 font-semibold">
                  {loanCustomer?.village}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Phone:</span>
                <span className="text-teal-300 font-semibold">
                  {loanCustomer?.phoneNumber}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Email:</span>
                <span className="text-orange-300 font-semibold">
                  {loanCustomer?.emailId || "—"}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Aadhar Card:</span>
                <span className="text-orange-300 font-semibold">
                  {loanCustomer?.aadharCard || "—"}
                </span>
              </p>
            </div>

            {/* Right column */}
            <div className="space-y-4 pl-0 md:pl-4">

              {isBookingOnlyBill ? (
  <>
    <p className="flex justify-between">
      <span className="text-gray-300 font-medium">Booking Principal:</span>
      <span className="text-green-400 font-semibold">
        {formatMoney(
          items.reduce((sum, item) => sum + Number(item.total_amount || 0), 0)
        )}
      </span>
    </p>

    <p className="flex justify-between">
      <span className="text-gray-300 font-medium">Remaining Principal:</span>
      <span className="text-sky-400 font-semibold">
        {formatMoney(
          items.reduce((sum, item) => sum + Number(item.due_amount || 0), 0)
        )}
      </span>
    </p>

    <p className="flex justify-between">
      <span className="text-gray-300 font-medium">Accrued Benefit:</span>
      <span className="text-orange-400 font-semibold">
       {formatBenefit(bookingAccruedBenefit)}
      </span>
    </p>

    <p className="flex justify-between">
      <span className="text-gray-300 font-medium">Paid Benefit:</span>
      <span className="text-purple-400 font-semibold">
        {formatBenefit(bookingPaidBenefit)}
      </span>
    </p>
  </>
) : (
  <>
 <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Total Amount:</span>
                <span className="text-green-400 font-semibold">
                  {loanCustomer?.totalAmount}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Paid Amount :</span>
                <span className="text-blue-400 font-semibold">
                  {loanCustomer?.paidAmount}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">Due Amount :</span>
                <span className="text-sky-400 font-semibold">
                  {loanCustomer?.dueAmount}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">
                  Paid Interest Amount:
                </span>
                <span className="text-purple-400 font-semibold">
                  {loanCustomer?.paidInterestAmount}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-300 font-medium">
                  Due Interest Amount:
                </span>
                <span className="text-red-400 font-semibold">
                  {loanCustomer?.dueInterestAmount}
                </span>
              </p>
                </>
)}
             


              <div className="flex gap-4 pt-2">
                {/* START SIGN BUTTON */}
                {startSignature ? (
                  <img
                    src={startSignature}
                    alt="Start Signature"
                    className="w-24 h-16 md:w-28 md:h-20 object-contain border rounded-md bg-gray-100 p-1"
                  />
                ) : (
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => {
                      setSelectedBillNo(loanCustomer.loanBillNumber);
                      setSignType("START");
                      setSignDialogOpen(true);
                    }}
                  >
                    Start Sign
                  </Button>
                )}

                {/* END SIGN BUTTON */}
                {endSignature ? (
                  <img
                    src={endSignature}
                    alt="End Signature"
                    className="w-28 h-20 object-contain border rounded-md bg-gray-100 p-1"
                  />
                ) : (
                  <Button
                    variant="contained"
                    size="small"
                    color="secondary"
                    onClick={() => {
                      setSelectedBillNo(loanCustomer.loanBillNumber);
                      setSignType("END");
                      setSignDialogOpen(true);
                    }}
                  >
                    End Sign
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-10 p-3 flex flex-col items-center justify-center">
        {items.length > 0 && (
          <div className="p-6 rounded-3xl w-full max-w-6xl bg-white/75 backdrop-blur-lg border border-[#d0b3ff] shadow-[0_10px_30px_rgba(136,71,255,0.3)]">
            <h3 className=" text-3xl font-bold mb-10 text-blue-600">
              Billing History
            </h3>
            <Box
              sx={{
                width: "100%",
                overflowX: "auto", // allows horizontal scrolling on small screens
              }}
            >
              <Table sx={{ minWidth: 1250 /* ensure table doesn’t collapse */ }}>
    <thead className="bg-gray-200">
  <tr>
    <th className="border px-3 py-2">Item ID</th>
    <th className="border px-3 py-2">Date</th>
    <th className="border px-3 py-2">Item</th>
    <th className="border px-3 py-2">Metal</th>
    <th className="border px-3 py-2">Weight</th>
    <th className="border px-3 py-2">Status</th>
    <th className="border px-3 py-2">Total</th>
    <th className="border px-3 py-2">Due</th>

 {hasBookingItems && (
  <>
    <th className="border px-3 py-2">Benefit Accrued</th>
    <th className="border px-3 py-2">Benefit Paid</th>
  </>
)}

{hasNonBookingItems && (
  <th className="border px-3 py-2">I.Due</th>
)}

    <th className="border px-3 py-2">Pay</th>
    <th className="border px-3 py-2">View</th>
    <th className="border px-3 py-2">Edit</th>
  </tr>
</thead>

                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.loanId}>
                      <TableCell className={`border px-3 py-2 `}>
                        {item.loanId}
                      </TableCell>
                      <TableCell className={`border px-3 py-2 `}>
                        {formatDate(item.loanDate)}
                      </TableCell>


                      <TableCell className={`border px-3 py-2 `}>
                        {item.itemName}
                      </TableCell>
                      <TableCell className={`border px-3 py-2 `}>
                        {item.metal}
                      </TableCell>
                      <TableCell className={`border px-3 py-2 `}>
                        {item.gross_weight}
                      </TableCell>
                      <TableCell
                        className={`border px-3 py-2 `}
                        sx={{
                          color:
                            item.deliveryStatus === "Delivered"
                              ? "#2e7d32" // green
                              : item.deliveryStatus === "Pending"
                                ? "#ed6c02" // orange/yellow
                                : item.deliveryStatus === "Canceled"
                                  ? "#d32f2f" // red
                                  : "inherit",
                          fontWeight: "bold",
                        }}
                      >
                        {item.deliveryStatus}
                      </TableCell>

                      <TableCell
                        className={`border px-3 py-2 `}
                        sx={{
                          color: "#ca8a04",
                        }}
                      >
                        {formatMoney(item.total_amount)}
                      </TableCell>

                      <TableCell
                        className={`border px-3 py-2 ${
                          item.due_amount !== 0
                            ? "text-red-600 font-semibold"
                            : ""
                        }`}
                      >
                        {formatMoney(item.due_amount)}
                      </TableCell>
{hasBookingItems && (
  <>
    <TableCell className="border px-3 py-2">
  {isBookingItem(item.itemName)
    ? formatBenefit(item.bookingBenefitAccrued)
    : "-"}
</TableCell>

<TableCell className="border px-3 py-2">
  {isBookingItem(item.itemName)
    ? formatBenefit(item.bookingBenefitPaid)
    : "-"}
</TableCell>
  </>
)}

{hasNonBookingItems && (
  <TableCell className="border px-3 py-2">
    {isBookingItem(item.itemName)
      ? "-"
      : formatMoney(item.due_interest_amount)}
  </TableCell>
)}


                 
      <TableCell
  className="border px-3 py-2 text-center"
  sx={{ fontSize: "0.95rem" }}
>
  {item.deliveryStatus === "Canceled" ? (
    "-"
  ) : isBookingItem(item.itemName) ? (
    <div className="flex flex-col justify-center items-center gap-2 min-w-[120px]">
      <Button
        size="small"
        variant="contained"
        color="primary"
        onClick={() => openBookingDialog(item)}
      >
        Add Booking
      </Button>

      <Button
        size="small"
        variant="contained"
        color="success"
        onClick={() => openBenefitPayment(item)}
      >
        Pay Benefit
      </Button>
    </div>
  ) : (
    <IconButton
      size="medium"
      sx={{
        color: "#4CAF50",
        "&:hover": { backgroundColor: "#E0E0E0" },
      }}
      onClick={() => {
        setSelectedItemId(item.loanId);
        setPayAmount("");
        setPayMethod("");
        setPayType("");
        setPayDescription("");
        setPayDialogOpen(true);
      }}
    >
      <CurrencyRupeeIcon fontSize="medium" />
    </IconButton>
  )}
</TableCell>

                      <TableCell className={`border px-3 py-2 `}>
                        <IconButton
                          size="medium"
                          color="primary"
                          sx={{
                            "&:hover": { backgroundColor: "#E0E0E0" },
                          }}
                          onClick={() => handleViewMore(item.loanId)}
                        >
                          <VisibilityIcon fontSize="medium" />
                        </IconButton>
                      </TableCell>
                      <TableCell className={`border px-3 py-2 `}>
                        {item.deliveryStatus === "Canceled" ? (
                          <>-</>
                        ) : (
                          <IconButton
                            size="small"
                            color="warning"
                            sx={{
                              "&:hover": { backgroundColor: "#E0E0E0" },
                            }}
                            onClick={() => {
                              handleEditItem(item.loanId);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </div>
        )}
      </div>

      <Dialog open={payDialogOpen} onClose={() => setPayDialogOpen(false)}>
        <DialogTitle>Enter Payment Amount</DialogTitle>
        <DialogContent>
          <Box
            display="flex"
            flexDirection="column"
            gap={3} // ✅ space between inputs
          >
          {isBookingItem(selectedLoanItem?.itemName) ? (
  <TextField
    label="Payment Type"
    value="Paying Booking Benefit"
    fullWidth
    variant="outlined"
    InputProps={{ readOnly: true }}
  />
) : (
  <TextField
    select
    label="Payment Type"
    value={payType}
    onChange={(e) => setPayType(e.target.value)}
    fullWidth
    variant="outlined"
    InputLabelProps={{ shrink: true }}
  >
    <MenuItem value="">
      <em>Select Payment Type</em>
    </MenuItem>
    <MenuItem value="Paying Principle">Paying Principle</MenuItem>
    <MenuItem value="Adding Principle">Adding Principal</MenuItem>
    <MenuItem value="Paying Interest">Paying Interest</MenuItem>
  </TextField>
)}
         
            <TextField
              select
              label="Payment Method"
              value={payMethod}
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
            <TextField
  label="Description"
  fullWidth
  multiline
  minRows={2}
  value={payDescription}
  onChange={(e) => setPayDescription(e.target.value)}
/>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPayDialogOpen(false)} color="secondary">
            Cancel
          </Button>
         
<Button
  color="primary"
  variant="contained"
  disabled={paymentSaving}
  onClick={() => {
    const amount = Number(payAmount);

    if (
      !selectedItemId ||
      !payMethod ||
      !payType ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      alert("Please enter valid payment details");
      return;
    }

    // Validate full principal payment before confirmation
if (!validateFullPrincipalPayment()) {
  return;
}

if (
  payType === "Paying Booking Benefit" &&
  selectedLoanItem &&
  amount > asNumber(selectedLoanItem.bookingBenefitAccrued)
) {
  alert("Payment cannot exceed the accrued Booking benefit.");
  return;
}

if (
  payType === "Paying Booking Principal" &&
  selectedLoanItem &&
  amount > asNumber(selectedLoanItem.due_amount)
) {
  alert("Payment cannot exceed the remaining Booking principal.");
  return;
}

  if (payType === "Adding Principle") {
  if (!selectedLoanItem) {
    alert("Loan item details not found");
    return;
  }

  // Booking top-ups do not calculate normal loan interest.
  if (!isBookingItem(selectedLoanItem.itemName)) {
    if (
      loanInterestRate == null ||
      !Number.isFinite(loanInterestRate) ||
      loanInterestRate < 0
    ) {
      alert("Loan interest rate is unavailable");
      return;
    }
  }

  setPayDialogOpen(false);
  setConfirmAddingOpen(true);
  return;
}

    setPayDialogOpen(false);
setConfirmPaymentOpen(true);
  }}
>
  {paymentSaving ? "Saving..." : "Pay Now"}
</Button>

        </DialogActions>
      </Dialog>

      {/* SIGNATURE DIALOG */}
      <Dialog open={signDialogOpen} onClose={() => setSignDialogOpen(false)}>
        <DialogTitle>
          {signType === "START" ? "Start-Sign" : "End-Sign"}
        </DialogTitle>

        <DialogContent
          sx={{
            overflow: "hidden",
            touchAction: "none",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "400px",
              height: "200px",
              border: "2px solid black",
              touchAction: "none", // IMPORTANT: prevents scrolling while drawing
            }}
          >
            <SignatureCanvas
              ref={signPad}
              canvasProps={{ style: { width: "100%", height: "100%" } }}
            />{" "}
          </div>

          <Button
            variant="outlined"
            color="warning"
            sx={{ mt: 2 }}
            onClick={() => signPad.current?.clear()}
          >
            Clear
          </Button>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSignDialogOpen(false)}>Cancel</Button>

          <Button
            variant="contained"
            onClick={async () => {
              const signatureBase64 = signPad.current?.toDataURL();

              if (!signatureBase64) return;

              const token = localStorage.getItem("token");

              const url =
                signType === "START"
                  ? `/admin/start-sign/${selectedBillNo}`
                  : `/admin/end-sign/${selectedBillNo}`;

              await api.post(
                url,
                { signature: signatureBase64 },
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );

              alert("Signature saved!");
              await fetchLoanCustomerDetails();

              setSignDialogOpen(false);
            }}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>
      
<Dialog
  open={confirmAddingOpen}
  onClose={() => {
    if (!paymentSaving) setConfirmAddingOpen(false);
  }}
  fullWidth
  maxWidth="sm"
>
<DialogTitle>
  {isBookingItem(selectedLoanItem?.itemName)
    ? "Confirm Additional Booking Principal"
    : "Confirm Additional Principal & Interest"}
</DialogTitle>

  <DialogContent dividers>
    {selectedLoanItem && (
      <Box display="flex" flexDirection="column" gap={2}>
        <p>Loan Item ID: {selectedLoanItem.loanId}</p>

        <p>
          Existing Principal:{" "}
          {money(selectedLoanItem.total_amount ?? 0)}
        </p>

        <p>
          Existing Principal Due:{" "}
          {money(selectedLoanItem.due_amount ?? 0)}
        </p>

        {!isBookingItem(selectedLoanItem.itemName) && (
  <>
    <p>Interest Rate: {loanInterestRate}%</p>
    <p>Additional Interest: {money(additionalInterest)}</p>
  </>
)}

        <p>
          Additional Principal: {money(additionalPrincipal)}
        </p>

      

        <hr />

        <strong>
          New Total Principal:{" "}
          {money(
            asNumber(selectedLoanItem.total_amount) + additionalPrincipal
          )}
        </strong>

        <strong>
          New Principal Due:{" "}
          {money(
            asNumber(selectedLoanItem.due_amount) +
              additionalPrincipal
          )}
        </strong>

       {!isBookingItem(selectedLoanItem.itemName) && (
  <strong>
    New Interest Due:{" "}
    {money(
      asNumber(selectedLoanItem.due_interest_amount) +
        additionalInterest
    )}
  </strong>
)}
      </Box>
    )}
  </DialogContent>

  <DialogActions>
    <Button
      disabled={paymentSaving}
      onClick={() => {
  setConfirmAddingOpen(false);
  setPayDialogOpen(true);
}}
    >
      Cancel
    </Button>

    <Button
      variant="contained"
      disabled={paymentSaving}
     onClick={() => {
  void submitLoanPayment();
}}
    >
      Confirm & Save
    </Button>
  </DialogActions>
</Dialog>

<Dialog
  open={confirmPaymentOpen}
  onClose={() => {
    if (!paymentSaving) setConfirmPaymentOpen(false);
  }}
  fullWidth
  maxWidth="sm"
>
  <DialogTitle>
  Confirm{" "}
  {payType === "Paying Booking Principal"
  ? "Booking Principal Payment"
  : payType === "Paying Booking Benefit"
    ? "Booking Benefit Payment"
    : payType === "Paying Principle"
      ? "Principal Payment"
      : "Interest Payment"}
</DialogTitle>

  <DialogContent dividers>
    {selectedLoanItem && (
      <Box display="flex" flexDirection="column" gap={2}>

        <p>
          <strong>Loan Item ID:</strong> {selectedLoanItem.loanId}
        </p>

        <p>
          <strong>Payment Type:</strong> {payType}
        </p>

        <p>
          <strong>Payment Method:</strong> {payMethod}
        </p>

        <p>
          <strong>Payment Amount:</strong> {money(paymentAmount)}
        </p>

       {isBookingItem(selectedLoanItem.itemName) ? (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 1,
      p: 2,
      borderRadius: 2,
      bgcolor: "#f8fafc",
      color: "#0f172a",
    }}
  >
    <strong>Balance</strong>
    <strong>Before</strong>
    <strong>After</strong>

    <span>Remaining Principal</span>
    <span>{money(asNumber(selectedLoanItem.due_amount))}</span>
  <strong>
  {money(
    payType === "Adding Principle"
      ? currentPrincipalDue + paymentAmount
      : payType === "Paying Booking Principal"
        ? currentPrincipalDue - paymentAmount
        : currentPrincipalDue
  )}
</strong>

    <span>Accrued Benefit</span>
    <span>{formatBenefit(selectedLoanItem.bookingBenefitAccrued)}</span>
    <strong>
     {formatBenefit(
  payType === "Paying Booking Benefit"
    ? asNumber(selectedLoanItem.bookingBenefitAccrued) - paymentAmount
    : asNumber(selectedLoanItem.bookingBenefitAccrued)
)}
    </strong>

    <span>Paid Benefit</span>
    <span>{formatBenefit(selectedLoanItem.bookingBenefitPaid)}</span>
    <strong>
      {formatBenefit(
  payType === "Paying Booking Benefit"
    ? asNumber(selectedLoanItem.bookingBenefitPaid) + paymentAmount
    : asNumber(selectedLoanItem.bookingBenefitPaid)
)}
    </strong>
  </Box>
) : (
  // Keep your existing normal-loan balance grid here unchanged.
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 1,
      p: 2,
      borderRadius: 2,
      bgcolor: "#f8fafc",
      color: "#0f172a",
    }}
  >
    <strong>Balance</strong>
    <strong>Before</strong>
    <strong>After</strong>

    <span>Principal Paid</span>
    <span>{money(currentPrincipalPaid)}</span>
    <strong>{money(newPrincipalPaid)}</strong>

    <span>Principal Due</span>
    <span>{money(currentPrincipalDue)}</span>
    <strong>{money(newPrincipalDue)}</strong>

    <span>Interest Paid</span>
    <span>{money(currentInterestPaid)}</span>
    <strong>{money(newInterestPaid)}</strong>

    <span>Interest Due</span>
    <span>{money(currentInterestDue)}</span>
    <strong>{money(newInterestDue)}</strong>
  </Box>
)}

        <p style={{ fontSize: "13px", color: "#64748b" }}>
          Please verify the payment and updated balances
          before saving.
        </p>

      </Box>
    )}
  </DialogContent>

  <DialogActions>
    <Button
      disabled={paymentSaving}
      onClick={() => {
        setConfirmPaymentOpen(false);
        setPayDialogOpen(true);
      }}
    >
      Back
    </Button>

    <Button
      variant="contained"
      disabled={paymentSaving || !selectedLoanItem}
      onClick={() => {
        void submitLoanPayment();
      }}
    >
      {paymentSaving ? "Saving..." : "Confirm & Save"}
    </Button>
  </DialogActions>
</Dialog>


<Dialog
  open={bookingDialogOpen}
  onClose={() => {
    if (!bookingSaving) setBookingDialogOpen(false);
  }}
  fullWidth
  maxWidth="sm"
>
  <DialogTitle>Add Booking Deposit</DialogTitle>

  <DialogContent dividers>
    {selectedLoanItem && (
      <Box display="flex" flexDirection="column" gap={2}>

        <strong>Metal: {selectedLoanItem.metal}</strong>

        <TextField
  label="Metal Rate (per 10 grams)"
  type="number"
  fullWidth
  value={bookingRate}
  onChange={(e) => {
    setBookingRate(e.target.value);
    setBookingOriginalRate(e.target.value);
  }}
/>

       <Box display="flex" gap={1} flexWrap="wrap">
  {[500, 700, 1000].map((extra) => (
    <Button
      key={extra}
      size="small"
      variant="outlined"
      onClick={() => {
        const baseRate = Number(bookingOriginalRate);
        setBookingRate((baseRate + extra).toString());
      }}
    >
      +{extra}
    </Button>
  ))}
</Box>

        <TextField
          label="Weight (grams)"
          type="number"
          fullWidth
          value={bookingWeight}
          onChange={(e) => setBookingWeight(e.target.value)}
          inputProps={{ step: "any", min: "0" }}
        />

        <TextField
          label="Calculated Booking Amount"
          fullWidth
          value={`₹${bookingAmount.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          InputProps={{ readOnly: true }}
        />

        <TextField
          select
          label="Payment Method"
          fullWidth
          value={bookingPaymentMethod}
          onChange={(e) => setBookingPaymentMethod(e.target.value)}
        >
          <MenuItem value="Cash">Cash</MenuItem>
          <MenuItem value="Phone Pay">Phone Pay</MenuItem>
        </TextField>

        <TextField
          label="Description"
          fullWidth
          multiline
          minRows={2}
          value={bookingDescription}
          onChange={(e) => setBookingDescription(e.target.value)}
        />

      </Box>
    )}
  </DialogContent>

  <DialogActions>
    <Button
      disabled={bookingSaving}
      onClick={() => setBookingDialogOpen(false)}
    >
      Cancel
    </Button>

    <Button
      variant="contained"
      disabled={bookingSaving}
      onClick={() => void saveBookingDeposit()}
    >
      {bookingSaving ? "Saving..." : "Save Booking"}
    </Button>
  </DialogActions>
</Dialog>


    </div>
  );
};

export default BillLoanDetails;
