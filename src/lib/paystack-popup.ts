/** Paystack's own popup script. Loaded only when the customer presses Pay, always from Paystack (their rule for card pages). */
const SCRIPT_URL = "https://js.paystack.co/v2/inline.js";

export interface PopupCallbacks {
  readonly onSuccess: () => void;
  readonly onCancel: () => void;
  readonly onError: (error: { readonly message?: string }) => void;
}

interface Popup {
  readonly resumeTransaction: (accessCode: string, callbacks: PopupCallbacks) => unknown;
}

declare global {
  interface Window {
    PaystackPop?: new () => Popup;
  }
}

function loadScript(): Promise<void> {
  if (window.PaystackPop) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Paystack could not be loaded"));
    };
    document.head.appendChild(script);
  });
}

export async function openPaystack(accessCode: string, callbacks: PopupCallbacks): Promise<void> {
  await loadScript();
  if (!window.PaystackPop) throw new Error("Paystack could not be loaded");
  new window.PaystackPop().resumeTransaction(accessCode, callbacks);
}
