import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SignatureState {
  savedSignatureHtml: string | null;
  setSavedSignatureHtml: (html: string) => void;
}

export const useSignatureStore = create<SignatureState>()(
  persist(
    (set) => ({
      savedSignatureHtml: null,
      setSavedSignatureHtml: (html) => set({ savedSignatureHtml: html }),
    }),
    {
      name: "crm-signature-store",
    }
  )
);
