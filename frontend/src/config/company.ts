// Single source of truth for seller data, price model and the legal documents' variables.
// Every value starting with "⬛" is a placeholder: `npm run check:legal` fails while any remain,
// so the shop cannot be released with fake data (the previous build shipped a fake IBAN).

export const PLACEHOLDER = "⬛";
export const isPlaceholder = (v: string) => v.trim() === "" || v.startsWith(PLACEHOLDER);

export const COMPANY = {
  brand: "Po Twojej Stronie",
  /** Full business name exactly as in CEIDG/KRS, e.g. "Jan Kowalski Po Twojej Stronie" or "Po Twojej Stronie sp. z o.o." */
  legalName: "⬛ UZUPEŁNIJ: pełna firma przedsiębiorcy",
  /** Street, number, postcode, city */
  address: "⬛ UZUPEŁNIJ: adres siedziby / miejsca wykonywania działalności",
  nip: "⬛ UZUPEŁNIJ: NIP",
  regon: "⬛ UZUPEŁNIJ: REGON",
  /** e.g. "Centralna Ewidencja i Informacja o Działalności Gospodarczej (CEIDG)" or "KRS nr 0000…, Sąd Rejonowy …" */
  registry: "⬛ UZUPEŁNIJ: rejestr i numer wpisu (CEIDG albo KRS + sąd)",
  email: "⬛ UZUPEŁNIJ: e-mail w domenie firmy (np. kontakt@potwojejstronie.pl)",
  phone: "⬛ UZUPEŁNIJ: telefon",
  /** Address for complaints and withdrawal forms if different from `address`; leave "" if the same */
  complaintsAddress: "",
};

export const BANK = {
  holder: "⬛ UZUPEŁNIJ: odbiorca przelewu (zgodny z firmą)",
  account: "⬛ UZUPEŁNIJ: numer rachunku IBAN",
  bank: "⬛ UZUPEŁNIJ: nazwa banku",
};

/** Bank details are shown to customers only when all three are filled in. */
export const bankConfigured = () => !Object.values(BANK).some(isPlaceholder);

export const PRICING = {
  /** Prices stored in the backend (package.price) are NET amounts. */
  storedAsNet: true,
  /** VAT rate applied to net prices. Set to 0 and `vatExempt: true` if the seller is VAT-exempt. */
  vatRate: 0.23,
  vatExempt: false,
  /** Legal basis of the exemption, shown with prices when `vatExempt` is true. */
  vatExemptNote: "",
  /** Delivery of NFC cards / printed materials. Shown before ordering (art. 12 ust. 1 pkt 5 u.p.k.). */
  deliveryInfo: "⬛ UZUPEŁNIJ: koszt dostawy kart NFC (np. „Dostawa kurierem w cenie pakietu”)",
  /** Extra fee for cash on delivery, in PLN gross; 0 if none. */
  codFeeGross: 0,
};

export const SERVICE = {
  /** Working days from start of performance to delivering the first project draft, per package keyword. */
  leadTime: "⬛ UZUPEŁNIJ: termin realizacji (np. do 7 dni roboczych; Premium do 48 h)",
  /** What happens after the free 12 months of hosting — must be disclosed before ordering. */
  hostingAfterFreePeriod: "⬛ UZUPEŁNIJ: cena i zasady hostingu po 12 miesiącach (np. 99 zł brutto/rok, bez automatycznego przedłużenia)",
  /** Number of revision rounds included. */
  revisions: "⬛ UZUPEŁNIJ: liczba rund poprawek (np. 2)",
  /** Version/date of the terms. Bump on every change; it is sent with each order. */
  termsVersion: "2026-12-17",
  privacyVersion: "2026-12-17",
};

/** Hero statistics. Only put numbers here that you can document (u.p.n.p.r. art. 5). */
export const HERO_STATS: { value: string; label: string }[] = [
  { value: "3", label: "pakiety do wyboru" },
  { value: "NFC + QR", label: "w pakiecie Biznes i Premium" },
  { value: "12 mies.", label: "hostingu w cenie" },
];

/** Variables substituted into src/content/*.md as {{KEY}}. */
export const legalVars = (): Record<string, string> => ({
  FIRMA: COMPANY.legalName,
  MARKA: COMPANY.brand,
  ADRES: COMPANY.address,
  NIP: COMPANY.nip,
  REGON: COMPANY.regon,
  REJESTR: COMPANY.registry,
  EMAIL: COMPANY.email,
  TELEFON: COMPANY.phone,
  ADRES_REKLAMACJI: COMPANY.complaintsAddress || COMPANY.address,
  VAT: PRICING.vatExempt ? `sprzedawca korzysta ze zwolnienia z VAT (${PRICING.vatExemptNote})` : `${Math.round(PRICING.vatRate * 100)}% VAT`,
  DOSTAWA: PRICING.deliveryInfo,
  OPLATA_POBRANIE: PRICING.codFeeGross ? `${PRICING.codFeeGross} zł brutto` : "brak dodatkowej opłaty",
  TERMIN_REALIZACJI: SERVICE.leadTime,
  HOSTING_PO_OKRESIE: SERVICE.hostingAfterFreePeriod,
  POPRAWKI: SERVICE.revisions,
  WERSJA_REGULAMINU: SERVICE.termsVersion,
  WERSJA_POLITYKI: SERVICE.privacyVersion,
});
