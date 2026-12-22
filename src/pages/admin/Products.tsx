
import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Grid,
   MenuItem,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
} from "@mui/material";
import api from "@/services/api";
import QRCode from "qrcode";
import { useWorkers } from "@/contexts/WorkersContext";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";

const prettySelectSx = {
  "& .MuiOutlinedInput-root": {
    height: 56,
    borderRadius: 2,
  },
  "& .MuiSelect-select": {
    display: "flex",
    alignItems: "center",
    padding: "12px 14px",
  },
  "& .MuiInputLabel-root": {
    fontWeight: 500,
  },
};

type ProductQuery = {
  metal: string;
  itemName: string;
  catalogue: string;
  design: string;
  size: string;
  weightRange: string;
};

type StockProduct = {
  stockProductId: number;
  metal: string;
  itemName: string;

  catalogue?: string | null;
  design?: number | string | null;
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

  gross_weight?: number | null;

  stock?: number | null;
  stockBox?: string | null;
  linkWorker?: string | null;
  barcodeValue?: string | null;
  itemCode?: string | null;
  barcodeImageBase64?: string | null;
  epcNumber?: string | null;

    stone_rate?: number | null;
  wax_rate?: number | null;
  diamond_rate?: number | null;
  bits_rate?: number | null;
  enamel_rate?: number | null;
  pearls_rate?: number | null;
  other_rate?: number | null;

  methodType2?: string | null;
  sellingDate?: string | null;
};

interface StockProductResponse {
  totalStock: number;
  products: StockProduct[];
}

type StockApiResponse =
  | number
  | {
      stock?: number;
      newStock?: number;
      count?: number;
    };

type ProductForm = {
  metal: string;
  itemName: string;
  catalogue: string;
  design: string;
  size: string;
  metal_weight: string;
  wastage: string;
  making_charges: string;
  stone_weight: string;
  stone_rate: string;
  stone_amount: string;
  wax_weight: string;
  wax_rate: string;
  wax_amount: string;
  diamond_weight: string;
  diamond_rate: string;
  diamond_amount: string;
  bits_weight: string;
  bits_rate: string;
  bits_amount: string;
  enamel_weight: string;
  enamel_rate: string;
  enamel_amount: string;
  pearls_weight: string;
  pearls_rate: string;
  pearls_amount: string;
  other_weight: string;
  other_rate: string;
  other_amount: string;
  stock: string;
  stockBox: string;
  linkWorker?: string;
  gross_weight: string; // auto (metal_weight + stone_weight)
};

/* ---------- Initial State ---------- */
const initialQuery: ProductQuery = {
  metal: "",
  itemName: "",
  catalogue: "",
  design: "",
  size: "",
  weightRange: "",
};

const initialProduct: ProductForm = {
  metal: "",
  itemName: "",
  catalogue: "",
  design: "",
  size: "",
  metal_weight: "",
  wastage: "",
  making_charges: "",
  stone_weight: "",
  stone_rate: "",
  stone_amount: "",
  wax_weight: "",
  wax_rate: "",
  wax_amount: "",
  diamond_weight: "",
  diamond_rate: "",
  diamond_amount: "",
  bits_weight: "",
  bits_rate: "",
  bits_amount: "",
  enamel_weight: "",
  enamel_rate: "",
  enamel_amount: "",
  pearls_weight: "",
  pearls_rate: "",
  pearls_amount: "",
  other_weight: "",
  other_rate: "",
  other_amount: "",
  stock: "",
  stockBox: "",
  linkWorker: "",
  gross_weight: "",
};

export interface SpeclWorkRequest {
  itemName: string;
  metal: string;
  workerMetalWeight: number;
  otherMetalName: string;
  otherWeight: number;
  amount: number;
  wastage: number;
  itemLinkCode: string;
}

/* ============================ Component ============================ */

const isPlatedMetal = (metal?: string | null): boolean => {
  const normalized = metal?.trim().toLowerCase();

  return normalized === "gold plated" || normalized === "silver plated";
};

const Products: React.FC = () => {
  /* --------- SEARCH (top) --------- */
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const basePath = role === "SALES" ? "/sales" : "/admin";

  const [itemOptions, setItemOptions] = useState<string[]>([]);
  const [searchItemInputValue, setSearchItemInputValue] = useState("");
  const [searchItemDropdownOpen, setSearchItemDropdownOpen] = useState(false);

  const [productItemInputValue, setProductItemInputValue] = useState("");
  const [productItemDropdownOpen, setProductItemDropdownOpen] = useState(false);

  const [product, setProduct] = useState<ProductForm>(initialProduct);

const [editBarcodeInput, setEditBarcodeInput] = useState("");
const [editingBarcode, setEditingBarcode] = useState<string | null>(null);
const [isEditingSold, setIsEditingSold] = useState(false);
const [editSearchLoading, setEditSearchLoading] = useState(false);
 
const [editPasswordDialogOpen, setEditPasswordDialogOpen] = useState(false);
const [editPassword, setEditPassword] = useState("");
const [editPasswordLoading, setEditPasswordLoading] = useState(false);
const [pendingEditPayload, setPendingEditPayload] = useState<any>(null);

const [q, setQ] = useState<ProductQuery>(initialQuery);

  const platedProduct = isPlatedMetal(product.metal);

  const platedSearch = isPlatedMetal(q.metal);

  const [spclItemInputValue, setSpclItemInputValue] = useState("");
  const [spclItemDropdownOpen, setSpclItemDropdownOpen] = useState(false);
  const [topLoading, setTopLoading] = useState(false);
  const [topResults, setTopResults] = useState<StockProduct[] | null>(null);

  // inline edit for stock in top results
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const [savingId, setSavingId] = useState<number | null>(null);

  const [totalStock, setTotalStock] = useState<number>(0);
  const [selectedWorkerId, setSelectedWorkerId] = useState<number | "">("");
  const { workers, invalidate, refresh } = useWorkers();

  const [barcodeSearch, setBarcodeSearch] = useState("");
  const [barcodeSearchLoading, setBarcodeSearchLoading] = useState(false);
  const [selectedLabelRow, setSelectedLabelRow] = useState<StockProduct | null>(
    null,
  );
  const [labelFlowSource, setLabelFlowSource] = useState<
    "search" | "new" | null
  >(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const [epcValue, setEpcValue] = useState("");
  const [scanLoading, setScanLoading] = useState(false);
  const [saveEpcLoading, setSaveEpcLoading] = useState(false);
  const [labelImageSrc, setLabelImageSrc] = useState("");
  // controls visibility of the Products form
const [showProductForm, setShowProductForm] = useState(true);
  const onQChange =
    (k: keyof ProductQuery) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setQ((p) => ({ ...p, [k]: e.target.value }));

  const addProductStock = async () => {
    setShowProductForm(true);
  };
  const printingRef = useRef(false);

  const [spclWork, setSpclWork] = useState<SpeclWorkRequest>({
    itemName: "",
    metal: "",
    workerMetalWeight: 0,
    otherMetalName: "",
    otherWeight: 0,
    amount: 0,
    wastage: 0,
    itemLinkCode: "",
  });

  const handleChange =
    (field: keyof SpeclWorkRequest) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSpclWork({ ...spclWork, [field]: e.target.value });
    };

  const handleSelect = (field: keyof SpeclWorkRequest) => (e: any) => {
    setSpclWork({ ...spclWork, [field]: e.target.value });
  };

  const handleWorkAdding = async () => {
    if (!selectedWorkerId) {
      alert("Please select a worker.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await saveNewItemNameIfNeeded(spclWork.metal, spclWork.itemName);

      const requestBody = {
        itemName: spclWork.itemName,
        metal: spclWork.metal,
        workerMetalWeight: parseFloat(spclWork.workerMetalWeight.toString()),
        otherMetalName: spclWork.otherMetalName.toString(),
        otherWeight: parseFloat(spclWork.otherWeight.toString()),
        amount: parseFloat(spclWork.amount.toString()),
        wastage: parseFloat(spclWork.wastage.toString()),
        itemLinkCode: spclWork.itemLinkCode,
      };

      console.log("requestBody", JSON.stringify(requestBody));

      const res = await api.post(
        `${basePath}/addSpeclWork/${selectedWorkerId}`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = res.data;
      console.log("API result:", result);

      await invalidate();
      await refresh();

      // optional: clear form
      setSpclWork({
        itemName: "",
        metal: "",
        workerMetalWeight: 0,
        otherMetalName: "",
        otherWeight: 0,
        amount: 0,
        wastage: 0,
        itemLinkCode: "",
      });
      setSelectedWorkerId("");
      setSpclItemInputValue("");
      setSpclItemDropdownOpen(false);
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Error submitting lot work:", error.message);
      } else {
        console.error("Unexpected error:", error);
        alert("Failed to submit lot work.");
      }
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

  const capitalizeWords = (text: string) => {
    return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const fetchItemNamesByMetal = async (metal: string) => {
    const metalType = getMetalTypeForItemApi(metal);

    if (!metalType) {
      setItemOptions([]);
      return;
    }

    const token = localStorage.getItem("token") ?? "";

    const res = await api.get<{ itemName: string }[]>(
      `${basePath}/item-names/${encodeURIComponent(metalType)}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      },
    );
    const names = res.data
      .map((item) => item.itemName)
      .filter((name): name is string => Boolean(name));
    setItemOptions(names);
  };





  const saveNewItemNameIfNeeded = async (
    metal: string,
    itemNameValue: string,
  ) => {
    const metalType = getMetalTypeForItemApi(metal);
    const itemName = capitalizeWords(itemNameValue.trim());

    if (!metalType || !itemName) return;

    const alreadyExists = itemOptions.some(
      (item) => item.toLowerCase() === itemName.toLowerCase(),
    );

    if (alreadyExists) return;

    const token = localStorage.getItem("token") ?? "";

    await api.post(
      `${basePath}/item-names`,
      { metalType, itemName },
      {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      },
    );

    setItemOptions((prev) => [...prev, itemName].sort());
  };

  const searchTop = async () => {
    const plated = isPlatedMetal(q.metal);

    if (!q.metal.trim() || !q.itemName.trim()) {
      alert("Please select metal and item name.");
      setTopResults(null);
      return;
    }

    if (
      !plated &&
      (!q.catalogue.trim() ||
        !q.design.trim() ||
        !q.size.trim() ||
        !q.weightRange.trim())
    ) {
      alert("Please fill catalogue, design, size and weight range.");
      setTopResults(null);
      return;
    }

    try {
      setTopLoading(true);

      const token = localStorage.getItem("token") ?? "";

      let url: string;

      if (plated) {
        /*
         * This endpoint must exist in the backend.
         * See the backend note below.
         */
        url =
          `${basePath}/getStockProduct/plated` +
          `?metal=${encodeURIComponent(q.metal.trim())}` +
          `&itemName=${encodeURIComponent(q.itemName.trim())}`;
      } else {
        const [minStr, maxStr] = q.weightRange.trim().split("-");

        const min = Number(minStr);
        const max = Number(maxStr);

        url = `${basePath}/getStockProduct/${encodeURIComponent(
          q.metal.trim(),
        )}/${encodeURIComponent(q.itemName.trim())}/${encodeURIComponent(
          q.catalogue.trim(),
        )}/${encodeURIComponent(q.design.trim())}/${encodeURIComponent(
          q.size.trim(),
        )}/${min}/${max}`;
      }

      const res = await api.get<StockProductResponse>(url, {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : undefined,
      });

      const data = res.data;

      setTotalStock(data.totalStock ?? 0);

      const list = Array.isArray(data.products) ? data.products : [];

      if (list.length > 0) {
        setTopResults(list);
        setShowProductForm(false);
      } else {
        alert("No data found.");
        setTopResults(null);
      }
    } catch (err) {
      console.error("Product search failed:", err);

      alert("Search failed.");
      setTopResults(null);
    } finally {
      setTopLoading(false);
    }
  };

  const saveStock = async (row: StockProduct) => {
    if (editValue.trim() === "") {
      alert("Please enter a stock value.");
      return;
    }
    const newStock = Number(editValue.trim());
    if (Number.isNaN(newStock)) {
      alert("Stock must be a number.");
      return;
    }
    if (newStock <= 0) {
      alert("Stock to add must be greater than 0.");
      return;
    }

    const current = Number(row.stock ?? 0);

    try {
      setSavingId(row.stockProductId);

      const token = localStorage.getItem("token") ?? "";

      const response = await api.post<StockApiResponse>(
        `${basePath}/addStockCount/${row.stockProductId}`,
        null, // no body
        {
          params: { stock: newStock },
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      let newTotal = current + newStock;

      const data = response.data;

      if (typeof data === "number") {
        newTotal = data;
      } else if (data && typeof data === "object") {
        newTotal = Number(
          data.stock ?? data.newStock ?? data.count ?? newTotal,
        );
      }

      setTopResults((prev) =>
        prev
          ? prev.map((p) =>
              p.stockProductId === row.stockProductId
                ? { ...p, stock: newTotal }
                : p,
            )
          : prev,
      );

      setTotalStock((prev) => prev + newStock);

      setEditingId(null);
      setEditValue("");
    } catch (err) {
      if (err instanceof Error) {
        console.error("Stock update failed:", err.message);
      } else {
        console.error("Stock update failed:", err);
      }
      alert("Something went wrong while updating.");
    } finally {
      setSavingId(null);
    }
  };
  /* --------- PRODUCTS form (bottom) --------- */
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProductForm, string>>
  >({});
  const [submitLoading, setSubmitLoading] = useState(false);

  // Table B (shown only after a successful submit)
  const [bottomResults, setBottomResults] = useState<StockProduct[] | null>(
    null,
  );

  const validateProduct = (): boolean => {
    const newErrors: Partial<Record<keyof ProductForm, string>> = {};

    const plated = isPlatedMetal(product.metal);

    if (!product.metal.trim()) {
      newErrors.metal = "Required";
    }

    if (!product.itemName.trim()) {
      newErrors.itemName = "Required";
    }

    if (!product.making_charges || !product.making_charges.trim()) {
      newErrors.making_charges = plated
        ? "Item price is required"
        : "Making charges are required";
    } else if (Number(product.making_charges) <= 0) {
      newErrors.making_charges = plated
        ? "Item price must be greater than 0"
        : "Making charges must be greater than 0";
    }

 if (!isEditingSold) {
  if (!product.stock || !product.stock.trim()) {
    newErrors.stock = "Required";
  } else if (Number(product.stock) <= 0) {
    newErrors.stock = "Stock must be greater than 0";
  }
}

    if (!product.stockBox.trim()) {
      newErrors.stockBox = "Required";
    }

    if (!plated) {
      if (!product.catalogue.trim()) {
        newErrors.catalogue = "Required";
      }

      if (!product.design.trim()) {
        newErrors.design = "Required";
      }

      if (!product.size.trim()) {
        newErrors.size = "Required";
      }

      if (!product.metal_weight.trim()) {
        newErrors.metal_weight = "Required";
      } else if (Number(product.metal_weight) <= 0) {
        newErrors.metal_weight = "Metal weight must be greater than 0";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const onSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditingSold) {
  alert("This product is SOLD. Editing is not allowed.");
  return;
}
    if (!validateProduct()) {
      alert("Please fill the required fields.");
      return;
    }

    await saveNewItemNameIfNeeded(product.metal, product.itemName);

    const safeNum = (value: string | number | null | undefined): number =>
      value === null || value === undefined || value === "" ? 0 : Number(value);

    const plated = isPlatedMetal(product.metal);

    const payload = {
      metal: product.metal.trim(),
      itemName: product.itemName.trim(),

      catalogue: plated ? null : product.catalogue.trim(),

      design: plated ? null : product.design.trim(),

      size: plated ? null : product.size.trim(),

      metal_weight: plated ? null : safeNum(product.metal_weight),

      wastage: plated ? null : safeNum(product.wastage),

      /*
       * For plated products this field contains
       * the complete selling price.
       */
      making_charges: safeNum(product.making_charges),

      stone_weight: plated ? null : safeNum(product.stone_weight),

      stone_rate: plated ? null : safeNum(product.stone_rate),

      stone_amount: plated ? null : safeNum(product.stone_amount),

      wax_weight: plated ? null : safeNum(product.wax_weight),

      wax_rate: plated ? null : safeNum(product.wax_rate),

      wax_amount: plated ? null : safeNum(product.wax_amount),

      diamond_weight: plated ? null : safeNum(product.diamond_weight),

      diamond_rate: plated ? null : safeNum(product.diamond_rate),

      diamond_amount: plated ? null : safeNum(product.diamond_amount),

      bits_weight: plated ? null : safeNum(product.bits_weight),

      bits_rate: plated ? null : safeNum(product.bits_rate),

      bits_amount: plated ? null : safeNum(product.bits_amount),

      enamel_weight: plated ? null : safeNum(product.enamel_weight),

      enamel_rate: plated ? null : safeNum(product.enamel_rate),

      enamel_amount: plated ? null : safeNum(product.enamel_amount),

      pearls_weight: plated ? null : safeNum(product.pearls_weight),

      pearls_rate: plated ? null : safeNum(product.pearls_rate),

      pearls_amount: plated ? null : safeNum(product.pearls_amount),

      other_weight: plated ? null : safeNum(product.other_weight),

      other_rate: plated ? null : safeNum(product.other_rate),

      other_amount: plated ? null : safeNum(product.other_amount),

      gross_weight: plated ? null : safeNum(product.gross_weight),

      stock: safeNum(product.stock),
      stockBox: product.stockBox.trim(),

      linkWorker: plated ? null : product.linkWorker?.trim(),
       };

    // For EDIT, ask for admin password only after clicking UPDATE PRODUCT.
    if (editingBarcode) {
      setPendingEditPayload(payload);
      setEditPassword("");
      setEditPasswordDialogOpen(true);
      return;
    }

    try {
      setSubmitLoading(true);
      const token = localStorage.getItem("token") ?? "";

      console.log("Request Body:", payload);

     const res = editingBarcode
  ? await api.put<StockProduct>(
      `/admin/updateStockProduct/${encodeURIComponent(editingBarcode)}`,
      payload,
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      },
    )
  : await api.post<StockProduct | StockProduct[]>(
      `${basePath}/addStockProduct`,
      payload,
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      },
    );
      const data = res.data;
      const savedProduct = Array.isArray(data) ? data[0] : data;

      // clear previous RFID search data first
      setBarcodeSearch("");
      setSelectedLabelRow(null);
      setEpcValue("");
      setLabelImageSrc("");
      setLabelFlowSource(null);
      setBottomResults(null);

      const newBarcode = savedProduct.barcodeValue ?? "";

      setBarcodeSearch(newBarcode);

      if (newBarcode) {
        try {
          setBarcodeSearchLoading(true);

          const token = localStorage.getItem("token") ?? "";

          const barcodeRes = await api.get<StockProduct>(
            `${basePath}/getByBarcode`,
            {
              params: { barcodeValue: newBarcode },
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            },
          );

          setSelectedLabelRow(barcodeRes.data);
          setEpcValue(barcodeRes.data.epcNumber ?? "");
          setLabelFlowSource("search");
        } catch (err) {
          console.error("Auto barcode search failed:", err);
        } finally {
          setBarcodeSearchLoading(false);
        }
      }

  setProduct(initialProduct);
setProductItemInputValue("");
setProductItemDropdownOpen(false);
setErrors({});

setEditingBarcode(null);
setIsEditingSold(false);
setEditBarcodeInput("");
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error("Add product failed:", err.message);
      } else {
        console.error("Add product failed:", err);
      }
      alert("Something went wrong while submitting.");
    } finally {
      setSubmitLoading(false);
    }
  };

  // --- Utility functions ---
  const toNum = (v: string | number | undefined): number => {
    const n = Number(v);
    return !isNaN(n) && n > 0 ? n : 0;
  };

  const calculateAmount = (weight: number, rate: number): number => {
    if (weight <= 0 || rate <= 0) return 0;
    return weight * 5 * rate;
  };

  // --- State ---

  // --- Handler for normal product fields ---
  const onProductChange =
    (key: keyof ProductForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      setProduct((prev) => {
        const next: ProductForm = {
          ...prev,
          [key]: value,
        };

        if (!isPlatedMetal(next.metal)) {
          next.gross_weight = String(calcGrossWeight(next));
        } else {
          next.gross_weight = "";
        }

        return next;
      });

      if (errors[key]) {
        setErrors((prev) => ({
          ...prev,
          [key]: "",
        }));
      }
    };

  // --- Handler for materials with weight & rate ---
  const handleMaterialChange = (
    material:
      | "stone"
      | "bits"
      | "diamond"
      | "enamel"
      | "pearls"
      | "wax"
      | "other",
    field: "weight" | "rate",
    value: string,
  ) => {
    setProduct((prev) => {
      const next: ProductForm = {
        ...prev,
      };

      const fieldKey = `${material}_${field}` as keyof ProductForm;

      const weightKey = `${material}_weight` as keyof ProductForm;

      const rateKey = `${material}_rate` as keyof ProductForm;

      const amountKey = `${material}_amount` as keyof ProductForm;

      next[fieldKey] = value;

      const weight = toNum(next[weightKey]);
      const rate = toNum(next[rateKey]);
      const amount = calculateAmount(weight, rate);

      next[amountKey] = String(amount);

      next.gross_weight = String(calcGrossWeight(next));

      return next;
    });
  };

  // --- Gross weight calculator ---
  const calcGrossWeight = (p: ProductForm): number => {
    return (
      toNum(p.metal_weight) +
      toNum(p.stone_weight) +
      toNum(p.bits_weight) +
      toNum(p.diamond_weight) +
      toNum(p.enamel_weight) +
      toNum(p.pearls_weight) +
      toNum(p.other_weight) +
      toNum(p.wax_weight)
    );
  };

const verifyPasswordAndUpdateProduct = async () => {
  if (!editPassword.trim()) {
    alert("Please enter admin password.");
    return;
  }

  if (!editingBarcode || !pendingEditPayload) {
    alert("No product is selected for updating.");
    return;
  }

  try {
    setEditPasswordLoading(true);

    const token = localStorage.getItem("token") ?? "";

    // Step 1: Verify admin password on backend.
    await api.post(
      "/admin/verify-admin-action-password",
      { password: editPassword },
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : undefined,
      },
    );

    // Step 2: Update product only after successful verification.
    setSubmitLoading(true);

    const response = await api.put<StockProduct>(
      `/admin/updateStockProduct/${encodeURIComponent(editingBarcode)}`,
      pendingEditPayload,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : undefined,
      },
    );

    const updatedProduct = response.data;
    const updatedBarcode = updatedProduct.barcodeValue || editingBarcode;

    // Refresh barcode/RFID information.
    try {
      const barcodeResponse = await api.get<StockProduct>(
        "/admin/getByBarcode",
        {
          params: { barcodeValue: updatedBarcode },
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : undefined,
        },
      );

      setSelectedLabelRow(barcodeResponse.data);
      setEpcValue(barcodeResponse.data.epcNumber ?? "");
      setBarcodeSearch(updatedBarcode);
      setLabelFlowSource("search");
    } catch (refreshError) {
      console.error("Updated product refresh failed:", refreshError);
    }

    setEditPasswordDialogOpen(false);
    setEditPassword("");
    setPendingEditPayload(null);

    setProduct(initialProduct);
    setProductItemInputValue("");
    setProductItemDropdownOpen(false);
    setErrors({});
    setEditingBarcode(null);
    setIsEditingSold(false);
    setEditBarcodeInput("");

    alert("Product updated successfully.");
  } catch (error: any) {
    console.error("Product update/password verification failed:", error);

    alert(
      error.response?.data?.message ||
        "Incorrect admin password or product update failed.",
    );
  } finally {
    setEditPasswordLoading(false);
    setSubmitLoading(false);
  }
};

  const prepareLabelImage = async (
    row: StockProduct | null,
  ): Promise<string> => {
    if (!row?.barcodeValue) {
      return "";
    }

    if (row.barcodeImageBase64 && row.barcodeImageBase64.trim() !== "") {
      return `data:image/png;base64,${row.barcodeImageBase64}`;
    }

    try {
      const qrDataUrl = await QRCode.toDataURL(row.barcodeValue, {
        width: 140,
        margin: 0,
      });
      return qrDataUrl;
    } catch (err) {
      console.error("QR generation failed:", err);
      return "";
    }
  };

  const normalizeWeight = (value: unknown) => {
    if (value === null || value === undefined || value === "") return "-";
    const n = Number(value);
    if (Number.isNaN(n)) return String(value);
    return n.toFixed(3);
  };

  const searchProductForEdit = async () => {
  const barcode = editBarcodeInput.trim();

  if (!barcode) {
    alert("Please enter or scan a barcode.");
    return;
  }

  try {
    setEditSearchLoading(true);

    const token = localStorage.getItem("token") ?? "";

    const response = await api.get<StockProduct>(
      "/admin/getByBarcode",
      {
        params: { barcodeValue: barcode },
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : undefined,
      },
    );

    const data = response.data;

    const sold =
      String(data.methodType2 ?? "").toUpperCase() === "SELL";

    setProduct({
      metal: data.metal ?? "",
      itemName: data.itemName ?? "",
      catalogue: String(data.catalogue ?? ""),
      design: String(data.design ?? ""),
      size: String(data.size ?? ""),
      metal_weight: String(data.metal_weight ?? ""),
      wastage: String(data.wastage ?? ""),
      making_charges: String(data.making_charges ?? ""),

      stone_weight: String(data.stone_weight ?? ""),
      stone_rate: String(data.stone_rate ?? ""),
      stone_amount: String(data.stone_amount ?? ""),

      wax_weight: String(data.wax_weight ?? ""),
      wax_rate: String(data.wax_rate ?? ""),
      wax_amount: String(data.wax_amount ?? ""),

      diamond_weight: String(data.diamond_weight ?? ""),
      diamond_rate: String(data.diamond_rate ?? ""),
      diamond_amount: String(data.diamond_amount ?? ""),

      bits_weight: String(data.bits_weight ?? ""),
      bits_rate: String(data.bits_rate ?? ""),
      bits_amount: String(data.bits_amount ?? ""),

      enamel_weight: String(data.enamel_weight ?? ""),
      enamel_rate: String(data.enamel_rate ?? ""),
      enamel_amount: String(data.enamel_amount ?? ""),

      pearls_weight: String(data.pearls_weight ?? ""),
      pearls_rate: String(data.pearls_rate ?? ""),
      pearls_amount: String(data.pearls_amount ?? ""),

      other_weight: String(data.other_weight ?? ""),
      other_rate: String(data.other_rate ?? ""),
      other_amount: String(data.other_amount ?? ""),

      stock: String(data.stock ?? ""),
      stockBox: data.stockBox ?? "",
      gross_weight: String(data.gross_weight ?? ""),
    });

    setEditingBarcode(data.barcodeValue ?? barcode);
    setIsEditingSold(sold);
    setProductItemInputValue(data.itemName ?? "");
    setErrors({});
    setShowProductForm(true);

    if (sold) {
      alert("This product is SOLD. Stock quantity cannot be edited.");
    }
  } catch (error) {
    console.error("Product barcode search failed:", error);
    alert("Product not found for this barcode.");
    setEditingBarcode(null);
    setIsEditingSold(false);
  } finally {
    setEditSearchLoading(false);
  }
};

  const handleSearchByBarcode = async () => {
    if (!barcodeSearch.trim()) {
      alert("Please enter barcode value.");
      return;
    }

    try {
      setBarcodeSearchLoading(true);

      const token = localStorage.getItem("token") ?? "";
      const res = await api.get<StockProduct>(`${basePath}/getByBarcode`, {
        params: { barcodeValue: barcodeSearch.trim() },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      setSelectedLabelRow(res.data);
      setEpcValue(res.data.epcNumber ?? "");
      await prepareLabelImage(res.data);
      setLabelFlowSource("search");
    } catch (err) {
      console.error("Barcode search failed:", err);
      alert("No stock product found for this barcode.");
      setSelectedLabelRow(null);
      setEpcValue("");
      setLabelImageSrc("");
    } finally {
      setBarcodeSearchLoading(false);
    }
  };

  useEffect(() => {
    if (q.metal) {
      fetchItemNamesByMetal(q.metal);
    }
  }, [q.metal]);

  useEffect(() => {
    if (product.metal) {
      fetchItemNamesByMetal(product.metal);
    }
  }, [product.metal]);

  useEffect(() => {
    if (spclWork.metal) {
      fetchItemNamesByMetal(spclWork.metal);
    }
  }, [spclWork.metal]);

  const buildSmallLabelHtml = (r: StockProduct, imageSrc: string) => {
    const barcodeValue = r.barcodeValue ?? "-";
    const plated = isPlatedMetal(r.metal);

    const grossWeight = plated ? "-" : normalizeWeight(r.gross_weight);
    const metal_weight = plated ? "-" : normalizeWeight(r.metal_weight);
    const sizeValue = plated ? "-" : (r.size ?? "-");

    return `
<html>
<head>
  <style>
    @page {
      size: 68mm 30.5mm;
      margin: 0;
    }

    html,
    body {
      margin: 0 !important;
      padding: 0 !important;
      width: 68mm;
      height: 30.5mm;
      overflow: hidden !important;
    }

    * {
      box-sizing: border-box;
    }

    body {
      position: relative;
    }

    /*
      COMPLETE PRINTING DESIGN
      Change ONLY "top" if printer needs adjustment.

      More UP   = smaller/negative value
      More DOWN = bigger value
    */
   .label {
  position: absolute;
  top: 10mm;
  left: 2mm;

  width: 23mm;
  height: 24mm;

  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden;
}

.qr {
  position: absolute;
  top: 0.5mm;
  left: 7mm;

  width: 8mm;
  height: 8mm;

  margin: 0;
  padding: 0;
  display: block;
}

.text {
  position: absolute;
  top: 9mm;
  left: 1mm;

  font-family: "Arial Black", Arial, sans-serif;
  font-size: 4.6pt;
  font-weight: 900;
  line-height: 1;
  white-space: nowrap;
  margin: 0;
  padding: 0;
}

.gw {
  position: absolute;
  top: 13mm;
  left: 1mm;

  font-family: "Arial Black", Arial, sans-serif;
  font-size: 4.6pt;
  font-weight: 900;
  line-height: 1;
  white-space: nowrap;
  margin: 0;
  padding: 0;
}

.ntwt{
  position: absolute;
  top: 16mm;
  left: 1mm;

  font-family: "Arial Black", Arial, sans-serif;
  font-size: 4.6pt;
  font-weight: 900;
  line-height: 1;
  white-space: nowrap;
  margin: 0;
  padding: 0;
}
  .size {
  position: absolute;
  top: 19mm;
  left: 1mm;

  font-family: "Arial Black", Arial, sans-serif;
  font-size: 4.6pt;
  font-weight: 900;
  line-height: 1;
  white-space: nowrap;
  margin: 0;
  padding: 0;
}
  </style>
</head>

<body>
  <div class="label">

    ${imageSrc ? `<img class="qr" src="${imageSrc}" />` : ""}

    <div class="text">
      ${barcodeValue}
    </div>

    <div class="gw">
      GW: ${plated ? "-" : `${grossWeight}g`}
    </div>

    <div class="ntwt">
      NW: ${plated ? "-" : `${metal_weight}g`} 
    </div>
    <div class="size">SZ: ${sizeValue}</div>

  </div>
</body>
</html>`;
  };

  const handlePrintSmallLabel = async (r: StockProduct) => {
    if (printingRef.current) return;

    printingRef.current = true;

    try {
      const imageSrc = await prepareLabelImage(r);

      const printWindow = window.open("", "_blank", "width=420,height=420");

      if (!printWindow) {
        alert("Unable to open print window.");
        printingRef.current = false;
        return;
      }

      printWindow.document.open();
      printWindow.document.write(buildSmallLabelHtml(r, imageSrc));
      printWindow.document.close();

      setTimeout(() => {
        printWindow.focus();
        printWindow.print();

        // ✅ IMPORTANT
        setTimeout(() => {
          printWindow.close();
          printingRef.current = false;
        }, 1000);
      }, 500);
    } catch (err) {
      console.error(err);
      printingRef.current = false;
    }
  };

  const handleScanEpc = async () => {
    try {
      setScanLoading(true);

      const res = await fetch("http://127.0.0.1:5090/read-epc");
      const data = await res.json();

      if (!data.success) {
        alert("Failed to scan EPC");
        return;
      }

      setEpcValue(data.epc);
    } catch (err) {
      console.error(err);
      alert("RFID app not running. Please open RfidLocalBridge.exe");
    } finally {
      setScanLoading(false);
    }
  };

  const handleSaveEpc = async () => {
    if (!selectedLabelRow?.barcodeValue) {
      alert("No barcode row selected.");
      return;
    }

    if (!epcValue.trim()) {
      alert("Please scan or enter EPC number.");
      return;
    }

    try {
      setSaveEpcLoading(true);

      const token = localStorage.getItem("token") ?? "";
      await api.post(
        `${basePath}/stock-product/save-epc`,
        {
          barcodeValue: selectedLabelRow.barcodeValue,
          epc: epcValue.trim(),
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      alert("EPC saved successfully.");

      setSelectedLabelRow((prev) =>
        prev ? { ...prev, epcNumber: epcValue.trim() } : prev,
      );

      setBottomResults((prev) =>
        prev
          ? prev.map((item) =>
              item.barcodeValue === selectedLabelRow.barcodeValue
                ? { ...item, epcNumber: epcValue.trim() }
                : item,
            )
          : prev,
      );
    } catch (err: any) {
      console.error("Save EPC failed:", err);
      console.error("Response data:", err?.response?.data);
      console.error("Status:", err?.response?.status);

      alert(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          `Failed to save EPC. Status: ${err?.response?.status || "unknown"}`,
      );
    } finally {
      setSaveEpcLoading(false);
    }
  };

  return (
    <div
      className={
        role === "SALES" ? "min-h-screen bg-[#f8f5ff] px-6 py-6 lg:px-16" : ""
      }
    >
      <div className={role === "SALES" ? "max-w-7xl mx-auto space-y-8" : ""}>
      

      

        {/* ---------- PRODUCTS FORM (shown only when search failed or fields missing) ---------- */}
        {showProductForm && (
          <div>
            <Box component="form" onSubmit={onSubmitProduct}>
              <Paper
                elevation={0}
                sx={{
                  mt: 4,
                  p: 4,
                  borderRadius: 3,
                  backgroundColor: "background.paper",
                  border: "1px solid #d0b3ff",
                  boxShadow: "0 10px 30px rgba(136,71,255,0.15)",
                }}
              >
                <Typography
                  variant="h4"
                  fontWeight={700}
                  color="primary"
                  mb={3}
                >
                  Products
                </Typography>

{role !== "SALES" && (
  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      width: "100%",
      mb: 3,
    }}
  >
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        width: "100%",
        maxWidth: 750,
      }}
    >
      <TextField
        fullWidth
        placeholder="Scan or enter product barcode..."
        value={editBarcodeInput}
        onChange={(e) => setEditBarcodeInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            searchProductForEdit();
          }
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "#1976d2", fontSize: 25 }} />
            </InputAdornment>
          ),
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            height: 54,
            borderRadius: "50px",
            backgroundColor: "#fff",
            paddingLeft: 1.5,
            boxShadow: "0 3px 12px rgba(0,0,0,0.06)",
            "& fieldset": {
              borderColor: "#d6dce5",
            },
            "&:hover fieldset": {
              borderColor: "#1976d2",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#1976d2",
              borderWidth: 2,
            },
          },
          "& input": {
            fontSize: "15px",
          },
        }}
      />

      <Button
        variant="contained"
        onClick={searchProductForEdit}
        disabled={editSearchLoading}
        startIcon={
          editSearchLoading ? (
            <CircularProgress size={17} color="inherit" />
          ) : (
            <SearchIcon />
          )
        }
        sx={{
          height: 54,
          minWidth: 135,
          borderRadius: "50px",
          textTransform: "none",
          fontSize: "15px",
          fontWeight: 700,
          background: "linear-gradient(135deg, #1976d2, #1255a5)",
          boxShadow: "0 4px 12px rgba(25,118,210,0.25)",
          "&:hover": {
            background: "linear-gradient(135deg, #1565c0, #0d47a1)",
          },
        }}
      >
        Search
      </Button>

      {editingBarcode && (
        <Button
          variant="outlined"
          color="inherit"
          onClick={() => {
            setEditingBarcode(null);
            setIsEditingSold(false);
            setEditBarcodeInput("");
            setProduct(initialProduct);
            setProductItemInputValue("");
            setErrors({});
          }}
          sx={{
            height: 54,
            borderRadius: "50px",
            textTransform: "none",
          }}
        >
          Clear
        </Button>
      )}
    </Box>
  </Box>
)}
{editingBarcode && (
  <Typography color="primary" fontWeight={700} mb={2}>
    Editing Barcode: {editingBarcode}
  </Typography>
)}

             <fieldset
  disabled={isEditingSold}
  style={{
    border: 0,
    padding: 0,
    margin: 0,
    minWidth: 0,
    width: "100%",
  }}
>
  <Grid container spacing={2}>
                  {/* Metal select */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      select
                      label="Metal"
                      value={product.metal}
                      onChange={(e) => {
                        const selectedMetal = e.target.value;
                        const plated = isPlatedMetal(selectedMetal);

                        setProduct((prev) => {
                          if (plated) {
                            return {
                              ...initialProduct,
                              metal: selectedMetal,
                              itemName: "",
                              stock: prev.stock,
                              stockBox: prev.stockBox,
                            };
                          }

                          return {
                            ...prev,
                            metal: selectedMetal,
                            itemName: "",
                          };
                        });

                        setProductItemInputValue("");
                        setProductItemDropdownOpen(false);
                        setErrors({});
                      }}
                      fullWidth
                      error={!!errors.metal}
                      helperText={errors.metal || ""}
                      sx={prettySelectSx}
                      InputLabelProps={{ shrink: true }}
                      SelectProps={{
                        displayEmpty: true,
                        renderValue: (val) =>
                          val ? (
                            (val as string)
                          ) : (
                            <span style={{ color: "#9aa0a6" }}>
                              Select metal
                            </span>
                          ),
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
                  </Grid>

                  {/* ItemName Auto Complete */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Autocomplete
                      freeSolo
                      open={productItemDropdownOpen && itemOptions.length > 0}
                      onOpen={() =>
                        itemOptions.length > 0 &&
                        setProductItemDropdownOpen(true)
                      }
                      onClose={() => setProductItemDropdownOpen(false)}
                      options={itemOptions}
                      inputValue={productItemInputValue}
                      value={product.itemName || ""}
                      disabled={!product.metal}
                      filterOptions={(options, state) =>
                        options.filter((option) =>
                          option
                            .toLowerCase()
                            .includes(state.inputValue.toLowerCase()),
                        )
                      }
                      onInputChange={(_, newInputValue) => {
                        const formatted = capitalizeWords(newInputValue);

                        setProductItemInputValue(formatted);
                        setProduct((prev) => ({
                          ...prev,
                          itemName: formatted,
                        }));

                        setProductItemDropdownOpen(true);

                        if (errors.itemName) {
                          setErrors((prev) => ({ ...prev, itemName: "" }));
                        }
                      }}
                      onChange={(_, newValue) => {
                        const selected = newValue || "";

                        setProductItemInputValue(selected);
                        setProduct((prev) => ({
                          ...prev,
                          itemName: selected,
                        }));

                        setProductItemDropdownOpen(false);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="ItemName"
                          placeholder="Search or add item..."
                          fullWidth
                          error={!!errors.itemName}
                          helperText={errors.itemName || ""}
                          InputLabelProps={{ shrink: true }}
                          sx={prettySelectSx}
                        />
                      )}
                    />
                  </Grid>

                  {!platedProduct && (
                    <>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          select
                          label="catalogue"
                          value={product.catalogue}
                          onChange={onProductChange("catalogue")}
                          fullWidth
                          error={!!errors.catalogue}
                          helperText={errors.catalogue || ""}
                          sx={prettySelectSx}
                          InputLabelProps={{ shrink: true }}
                          SelectProps={{
                            displayEmpty: true,
                            renderValue: (val) =>
                              val ? (
                                (val as string)
                              ) : (
                                <span style={{ color: "#9aa0a6" }}>
                                  Select Catalogue
                                </span>
                              ),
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
                          <MenuItem value="Tops Collection">
                            Tops Collection
                          </MenuItem>
                          <MenuItem value="Jhumkhi Collection">
                            Tops Collection
                          </MenuItem>
                          <MenuItem value="Royal Ringtone">
                            Royal Ringtone
                          </MenuItem>
                          <MenuItem value="Gold Bond">Gold Bond</MenuItem>
                          <MenuItem value="Shree Viswakarma">
                            Shree Viswakarma
                          </MenuItem>
                          <MenuItem value="Self">Self</MenuItem>
                        </TextField>
                      </Grid>

                      {/* Design */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Design"
                          value={product.design}
                          onChange={onProductChange("design")}
                          fullWidth
                          error={!!errors.design}
                          helperText={errors.design || ""}
                        />
                      </Grid>

                      {/* Size */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Size"
                          value={product.size}
                          onChange={onProductChange("size")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                          error={!!errors.size}
                          helperText={errors.size || ""}
                        />
                      </Grid>

                      {/* Metal Weight */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Metal Weight"
                          type="number"
                          value={product.metal_weight}
                          onChange={onProductChange("metal_weight")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                          error={!!errors.metal_weight}
                          helperText={errors.metal_weight || ""}
                        />
                      </Grid>

                      {/* Wastage */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Wastage"
                          type="number"
                          value={product.wastage}
                          onChange={onProductChange("wastage")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Stone Weight"
                          type="number"
                          value={product.stone_weight}
                          onChange={(e) =>
                            handleMaterialChange(
                              "stone",
                              "weight",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Stone Rate"
                          type="number"
                          value={product.stone_rate}
                          onChange={(e) =>
                            handleMaterialChange(
                              "stone",
                              "rate",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Stone Amount"
                          value={product.stone_amount}
                          onChange={onProductChange("stone_amount")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      {/* ---- Bits ---- */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Bits Weight"
                          type="number"
                          value={product.bits_weight}
                          onChange={(e) =>
                            handleMaterialChange(
                              "bits",
                              "weight",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Bits Rate"
                          type="number"
                          value={product.bits_rate}
                          onChange={(e) =>
                            handleMaterialChange("bits", "rate", e.target.value)
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Bits Amount"
                          value={product.bits_amount}
                          onChange={onProductChange("bits_amount")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      {/* ---- Diamond ---- */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Diamond Weight"
                          type="number"
                          value={product.diamond_weight}
                          onChange={(e) =>
                            handleMaterialChange(
                              "diamond",
                              "weight",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Diamond Rate"
                          type="number"
                          value={product.diamond_rate}
                          onChange={(e) =>
                            handleMaterialChange(
                              "diamond",
                              "rate",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Diamond Amount"
                          value={product.diamond_amount}
                          onChange={onProductChange("diamond_amount")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      {/* ---- Enamel ---- */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Enamel Weight"
                          type="number"
                          value={product.enamel_weight}
                          onChange={(e) =>
                            handleMaterialChange(
                              "enamel",
                              "weight",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Enamel Rate"
                          type="number"
                          value={product.enamel_rate}
                          onChange={(e) =>
                            handleMaterialChange(
                              "enamel",
                              "rate",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Enamel Amount"
                          value={product.enamel_amount}
                          onChange={onProductChange("enamel_amount")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      {/* ---- Pearls ---- */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Pearls Weight"
                          type="number"
                          value={product.pearls_weight}
                          onChange={(e) =>
                            handleMaterialChange(
                              "pearls",
                              "weight",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Pearls Rate"
                          type="number"
                          value={product.pearls_rate}
                          onChange={(e) =>
                            handleMaterialChange(
                              "pearls",
                              "rate",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Pearls Amount"
                          value={product.pearls_amount}
                          onChange={onProductChange("pearls_amount")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      {/* ---- Wax ---- */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Wax Weight"
                          type="number"
                          value={product.wax_weight}
                          onChange={(e) =>
                            handleMaterialChange(
                              "wax",
                              "weight",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Wax Rate"
                          type="number"
                          value={product.wax_rate}
                          onChange={(e) =>
                            handleMaterialChange("wax", "rate", e.target.value)
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Wax Amount"
                          value={product.wax_amount}
                          onChange={onProductChange("wax_amount")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      {/* Other Weight */}
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Other Weight"
                          type="number"
                          value={product.other_weight}
                          onChange={(e) =>
                            handleMaterialChange(
                              "other",
                              "weight",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Other Rate"
                          type="number"
                          value={product.other_rate}
                          onChange={(e) =>
                            handleMaterialChange(
                              "other",
                              "rate",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Other Amount"
                          value={product.other_amount}
                          onChange={onProductChange("other_amount")}
                          inputProps={{
                            step: "any",
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowUp" ||
                                e.key === "ArrowDown"
                              ) {
                                e.preventDefault();
                              }
                            },
                          }}
                          onWheel={(e) => (e.target as HTMLInputElement).blur()}
                          fullWidth
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          label="Gross Weight (auto)"
                          value={product.gross_weight}
                          InputProps={{ readOnly: true }}
                          fullWidth
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <TextField
                          select
                          label="Link Worker"
                          value={product.linkWorker}
                          onChange={onProductChange("linkWorker")}
                          fullWidth
                          sx={prettySelectSx}
                          InputLabelProps={{ shrink: true }}
                          SelectProps={{
                            displayEmpty: true,
                            renderValue: (val) =>
                              val ? (
                                (val as string)
                              ) : (
                                <span style={{ color: "#9aa0a6" }}>
                                  Select Link Worker
                                </span>
                              ),
                          }}
                        >
                          <MenuItem value="">
                            <em>Select Link Worker</em>
                          </MenuItem>
                          <MenuItem value="No">No</MenuItem>
                          <MenuItem value="Yes">Yes</MenuItem>
                        </TextField>
                      </Grid>
                    </>
                  )}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label={
                        platedProduct ? "Total Item Price" : "Making Charges"
                      }
                      type="number"
                      value={product.making_charges}
                      onChange={onProductChange("making_charges")}
                      inputProps={{
                        step: "any",
                        min: "0",
                        onKeyDown: (e) => {
                          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                            e.preventDefault();
                          }
                        },
                      }}
                      onWheel={(e) => (e.target as HTMLInputElement).blur()}
                      fullWidth
                      error={!!errors.making_charges}
                      helperText={
                        errors.making_charges ||
                        (platedProduct
                          ? "Enter the complete selling price"
                          : "")
                      }
                    />
                  </Grid>

                 {/* Stock field / SOLD message */}
{isEditingSold ? (
  <Grid size={{ xs: 12 }}>
    <Box
      sx={{
        p: 2,
        border: "1px solid #ef9a9a",
        backgroundColor: "#fff5f5",
        borderRadius: 2,
      }}
    >
      <Typography color="error" fontWeight={700}>
        SOLD
      </Typography>

      <Typography color="error" variant="body2">
        This product is already sold. Stock quantity cannot be edited.
      </Typography>
    </Box>
  </Grid>
) : (
  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
    <TextField
      label="Stock"
      type="number"
      value={product.stock}
      onChange={onProductChange("stock")}
      inputProps={{
        step: "any",
        min: "0",
        onKeyDown: (e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
          }
        },
      }}
      onWheel={(e) => (e.target as HTMLInputElement).blur()}
      fullWidth
      error={!!errors.stock}
      helperText={errors.stock || ""}
    />
  </Grid>
)}

                  {/* Stock */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label="Stock Box"
                      value={product.stockBox}
                      onChange={onProductChange("stockBox")}
                      fullWidth
                      error={!!errors.stockBox}
                      helperText={errors.stockBox || ""}
                      disabled={isEditingSold}
                    />
                  </Grid>
                                </Grid>
              </fieldset>

                <Box display="flex" justifyContent="flex-end" mt={4}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={submitLoading || isEditingSold}
                    sx={{
                      background: "#8847FF",
                      fontWeight: 600,
                      textTransform: "none",
                      "&:hover": { background: "#6c30cc" },
                      px: 5,
                    }}
                  >
                   {submitLoading ? (
  <CircularProgress size={18} color="inherit" />
) : (
  editingBarcode ? "UPDATE PRODUCT" : "ADD PRODUCT"
)}
                  </Button>
                </Box>
              </Paper>
            </Box>
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                handleWorkAdding();
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  mt: 4,
                  p: 4,
                  borderRadius: 3,
                  backgroundColor: "background.paper",
                  border: "1px solid #d0b3ff",
                  boxShadow: "0 10px 30px rgba(136,71,255,0.15)",
                }}
              >
                <Typography
                  variant="h4"
                  fontWeight={700}
                  color="primary"
                  mb={3}
                >
                  Worker Spcl Work
                </Typography>

                <Grid container spacing={2}>
                  {/* Worker */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      select
                      fullWidth
                      label="Full Name"
                      value={selectedWorkerId}
                      onChange={(e) =>
                        setSelectedWorkerId(Number(e.target.value))
                      }
                      required
                      InputLabelProps={{ shrink: true }}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem value="" disabled>
                        -- Select Worker --
                      </MenuItem>
                      {workers.map(({ workerId, fullName }) => (
                        <MenuItem key={workerId} value={workerId}>
                          {fullName}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  {/* Metal select */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      select
                      label="Metal"
                      value={spclWork.metal}
                      onChange={(e) => {
                        const selectedMetal = e.target.value;

                        setSpclWork((prev) => ({
                          ...prev,
                          metal: selectedMetal,
                          itemName: "",
                        }));

                        setSpclItemInputValue("");
                        setSpclItemDropdownOpen(false);
                      }}
                      fullWidth
                    >
                      <MenuItem value="">Select Metal</MenuItem>
                      <MenuItem value="24 Gold">24 Gold</MenuItem>
                      <MenuItem value="22 Gold">22 Gold</MenuItem>
                      <MenuItem value="999 Silver">999 Silver</MenuItem>
                      <MenuItem value="995 Silver">995 Silver</MenuItem>
                      <MenuItem value="Gold Plated">Gold Plated</MenuItem>
                      <MenuItem value="Silver Plated">Silver Plated</MenuItem>
                    </TextField>
                  </Grid>

                  {/* ItemName select (depends on metal) */}
                  {/* Worker Spcl Work ItemName Auto Complete */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Autocomplete
                      freeSolo
                      open={spclItemDropdownOpen && itemOptions.length > 0}
                      onOpen={() =>
                        itemOptions.length > 0 && setSpclItemDropdownOpen(true)
                      }
                      onClose={() => setSpclItemDropdownOpen(false)}
                      options={itemOptions}
                      inputValue={spclItemInputValue}
                      value={spclWork.itemName || ""}
                      disabled={!spclWork.metal}
                      filterOptions={(options, state) =>
                        options.filter((option) =>
                          option
                            .toLowerCase()
                            .includes(state.inputValue.toLowerCase()),
                        )
                      }
                      onInputChange={(_, newInputValue) => {
                        const formatted = capitalizeWords(newInputValue);
                        setSpclItemInputValue(formatted);
                        setSpclWork((prev) => ({
                          ...prev,
                          itemName: formatted,
                        }));
                        setSpclItemDropdownOpen(true);
                      }}
                      onChange={(_, newValue) => {
                        const selected = newValue || "";
                        setSpclItemInputValue(selected);
                        setSpclWork((prev) => ({
                          ...prev,
                          itemName: selected,
                        }));
                        setSpclItemDropdownOpen(false);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Item Name"
                          placeholder="Search or add item..."
                          fullWidth
                          InputLabelProps={{ shrink: true }}
                        />
                      )}
                    />
                  </Grid>

                  {/* Metal Weight */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label="Worker Metal Weight"
                      type="number"
                      value={spclWork.workerMetalWeight}
                      onChange={handleChange("workerMetalWeight")}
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
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label="Other Metal Name"
                      value={spclWork.otherMetalName}
                      onChange={handleChange("otherMetalName")}
                      fullWidth
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label="Other Metal Weight"
                      type="number"
                      value={spclWork.otherWeight}
                      onChange={handleChange("otherWeight")}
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
                    />
                  </Grid>

                  {/* Wastage */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label="Wastage"
                      type="number"
                      value={spclWork.wastage}
                      onChange={handleChange("wastage")}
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
                    />
                  </Grid>

                  {/* Making Charges */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label="Amount"
                      type="number"
                      value={spclWork.amount}
                      onChange={handleChange("amount")}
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
                    />
                  </Grid>

                  {/* Other Weight */}
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      label="Item Link Code"
                      value={spclWork.itemLinkCode}
                      onChange={handleChange("itemLinkCode")}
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
                    />
                  </Grid>
                </Grid>
                <Box display="flex" justifyContent="flex-end" mt={4}>
                  <Button
                    variant="outlined"
                    onClick={handleWorkAdding}
                    sx={{
                      paddingX: 6,
                      paddingY: 0.2,
                      borderRadius: "12px",
                      fontWeight: "bold",
                      boxShadow: "0px 4px 10px rgba(136,71,255,0.5)",
                      borderColor: "#8847FF",
                      color: "#8847FF",
                      transition: "all 0.3s",
                      "&:hover": { backgroundColor: "#8847FF", color: "#fff" },
                    }}
                  >
                    Submmit
                  </Button>
                </Box>
              </Paper>
            </Box>
          </div>
        )}

        <Paper
          elevation={0}
          sx={{
            mt: 4,
            p: 3,
            borderRadius: 3,
            backgroundColor: "background.paper",
            border: "1px solid #d0b3ff",
            boxShadow: "0 10px 30px rgba(136,71,255,0.12)",
          }}
        >
          <Typography variant="h6" fontWeight={600} mb={2}>
            Search by Barcode for RFID Label
          </Typography>

          <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
            <TextField
              label="Barcode Value"
              value={barcodeSearch}
              onChange={(e) => setBarcodeSearch(e.target.value)}
              size="small"
              sx={{ minWidth: 260 }}
            />

            <Button
              variant="contained"
              onClick={handleSearchByBarcode}
              disabled={barcodeSearchLoading}
              sx={{
                borderRadius: 2,
                fontWeight: 700,
                backgroundColor: "#8847FF",
                "&:hover": { backgroundColor: "#6f33db" },
              }}
            >
              {barcodeSearchLoading ? "Searching..." : "Search"}
            </Button>
          </Box>
        </Paper>
        {selectedLabelRow && labelFlowSource === "search" && (
          <Paper
            elevation={0}
            sx={{
              mt: 4,
              p: 3,
              borderRadius: 3,
              backgroundColor: "background.paper",
              border: "1px solid #d0b3ff",
              boxShadow: "0 10px 30px rgba(136,71,255,0.12)",
            }}
          >
            <Typography variant="h6" fontWeight={600} mb={2}>
              RFID Label Preview
            </Typography>

            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
            >
              <Box
                sx={{
                  width: "25mm",
                  height: "26mm",
                  border: "1px solid #ddd",
                  background: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  p: "1.2mm",
                  boxSizing: "border-box",
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: "12mm",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mt: "0.4mm",
                  }}
                >
                  {labelImageSrc ? (
                    <img
                      src={labelImageSrc}
                      alt="qr"
                      style={{
                        maxWidth: "12mm",
                        maxHeight: "12mm",
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  ) : (
                    <Typography sx={{ fontSize: "9px" }}>No QR</Typography>
                  )}
                </Box>

                <Typography
                  sx={{
                    mt: "1.1mm",
                    fontSize: "9px",
                    fontWeight: 700,
                    lineHeight: 1.05,
                    textAlign: "center",
                    wordBreak: "break-all",
                    width: "100%",
                  }}
                >
                  {selectedLabelRow.barcodeValue ?? "-"}
                </Typography>

                <Typography
                  sx={{
                    mt: "0.6mm",
                    fontSize: "9px",
                    lineHeight: 1.05,
                    textAlign: "center",
                    width: "100%",
                  }}
                >
                  GW: {normalizeWeight(selectedLabelRow.gross_weight)}g
                </Typography>
              </Box>

              <Button
                variant="contained"
                onClick={() => handlePrintSmallLabel(selectedLabelRow)}
                sx={{
                  mt: 2,
                  backgroundColor: "#8847FF",
                  "&:hover": { backgroundColor: "#6f33db" },
                }}
              >
                Print Label
              </Button>
            </Box>
          </Paper>
        )}
        {selectedLabelRow && labelFlowSource === "search" && (
          <Paper
            elevation={0}
            sx={{
              mt: 4,
              p: 3,
              borderRadius: 3,
              backgroundColor: "background.paper",
              border: "1px solid #d0b3ff",
              boxShadow: "0 10px 30px rgba(136,71,255,0.12)",
            }}
          >
            <Typography variant="h6" fontWeight={600} mb={2}>
              EPC Mapping
            </Typography>

            <Box mb={2}>
              <Typography variant="body2">
                <strong>Selected Barcode:</strong>{" "}
                {selectedLabelRow.barcodeValue ?? "-"}
              </Typography>
              <Typography variant="body2">
                <strong>Gross Weight:</strong>{" "}
                {normalizeWeight(selectedLabelRow.gross_weight)}g
              </Typography>
            </Box>

            <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
              <TextField
                label="EPC Number"
                value={epcValue}
                onChange={(e) => setEpcValue(e.target.value)}
                size="small"
                sx={{ minWidth: 320 }}
              />

              <Button
                variant="contained"
                onClick={handleScanEpc}
                disabled={scanLoading}
                sx={{
                  backgroundColor: "#8847FF",
                  "&:hover": { backgroundColor: "#6f33db" },
                }}
              >
                {scanLoading ? "Scanning..." : "Scan EPC"}
              </Button>

              <Button
                variant="outlined"
                onClick={handleSaveEpc}
                disabled={saveEpcLoading || !epcValue.trim()}
              >
                {saveEpcLoading ? "Saving..." : "Save"}
              </Button>
            </Box>

            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              mt={2}
            >
              Keep only one RFID label near the reader before clicking Scan EPC.
            </Typography>
          </Paper>
        )}
            {/* Admin password confirmation for product update */}
        <Dialog
          open={editPasswordDialogOpen}
          onClose={() => {
            if (!editPasswordLoading && !submitLoading) {
              setEditPasswordDialogOpen(false);
              setEditPassword("");
              setPendingEditPayload(null);
            }
          }}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle>Confirm Admin Password</DialogTitle>

          <DialogContent>
            <Typography variant="body2" mb={2}>
              Enter your admin password to update this product.
            </Typography>

            <TextField
              autoFocus
              fullWidth
              type="password"
              label="Admin Password"
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  verifyPasswordAndUpdateProduct();
                }
              }}
              margin="dense"
            />
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() => {
                setEditPasswordDialogOpen(false);
                setEditPassword("");
                setPendingEditPayload(null);
              }}
              disabled={editPasswordLoading || submitLoading}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={verifyPasswordAndUpdateProduct}
              disabled={
                editPasswordLoading ||
                submitLoading ||
                !editPassword.trim()
              }
            >
              {editPasswordLoading || submitLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                "VERIFY & UPDATE"
              )}
            </Button>
          </DialogActions>
        </Dialog>
      </div>
      
    </div>
        
  );
};

export default Products;
