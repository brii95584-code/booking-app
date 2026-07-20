import { useEffect, useState } from "react";
import { addToast, subscribe } from "./toast-store";

export function useToast() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => subscribe(setToasts), []);
  return { toasts, toast: addToast };
}

export function toast(opts) {
  return addToast(opts);
}
