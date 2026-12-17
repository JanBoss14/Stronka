import type { InquiryStatus, OrderStatus, Package, PaymentMethod } from "./types";
import { PRICING } from "@/config/company";

const plnWhole = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 });
const plnCents = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatPLN = (n: number) => (Number.isInteger(n) ? plnWhole : plnCents).format(n);

const round2 = (n: number) => Math.round(n * 100) / 100;
const vat = () => (PRICING.vatExempt ? 0 : PRICING.vatRate);

/** Gross (consumer-facing) amount for a price as stored in the backend. */
export const grossOf = (stored: number) => (PRICING.storedAsNet ? round2(stored * (1 + vat())) : stored);
/** Net amount for a price as stored in the backend. */
export const netOf = (stored: number) => (PRICING.storedAsNet ? stored : round2(stored / (1 + vat())));
/** Line explaining net/VAT, e.g. "299 zł netto + 23% VAT". Empty when VAT-exempt. */
export const netNote = (stored: number) =>
  PRICING.vatExempt ? "zw. z VAT" : `${formatPLN(netOf(stored))} netto + ${Math.round(vat() * 100)}% VAT`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  nowe: "Nowe",
  w_realizacji: "W realizacji",
  oczekuje_platnosci: "Oczekuje na płatność",
  zakonczone: "Zakończone",
  anulowane: "Anulowane",
};
export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  nowe: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  w_realizacji: "bg-blue-600/20 text-blue-300 border-blue-500/30",
  oczekuje_platnosci: "bg-yellow-800/50 text-yellow-200 border-yellow-600/40",
  zakonczone: "bg-emerald-800/50 text-emerald-200 border-emerald-600/40",
  anulowane: "bg-red-900/40 text-red-300 border-red-700/40",
};
export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  nowe: "Nowe",
  w_toku: "W toku",
  zamkniete: "Zamknięte",
};
export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: "Przelew bankowy",
  cash_on_delivery: "Płatność przy odbiorze",
};

export const packageImage = (p: Pick<Package, "image_path" | "image_url">) =>
  p.image_path ? `/api/files/${p.image_path}` : p.image_url || "";

export { BANK as BANK_DETAILS, bankConfigured } from "@/config/company";
