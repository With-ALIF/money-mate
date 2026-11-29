"use client";

import { AuthProvider } from "@/context/AuthContext";
import { FinanceProvider } from "@/context/FinanceContext";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { Toaster } from "@/components/ui/sonner";

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <FinanceProvider>
        {children}
        <Toaster position="top-center" richColors />
        <ServiceWorkerRegistrar />
      </FinanceProvider>
    </AuthProvider>
  );
}
