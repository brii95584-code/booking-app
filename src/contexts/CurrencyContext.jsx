import { createContext, useContext, useState, useEffect } from "react";
import { CURRENCIES } from "@/lib/currency";

const CurrencyContext = createContext(null);
const STORAGE_KEY = "STYLO_currency";

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(
    () => localStorage.getItem(STORAGE_KEY) || "GBP"
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currency);
  }, [currency]);

  const setCurrency = (c) => {
    if (CURRENCIES[c]) setCurrencyState(c);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, currencies: CURRENCIES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}

