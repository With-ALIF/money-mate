"use client";

import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { FinanceProvider } from "@/context/FinanceContext";
import { Toaster } from "@/components/ui/sonner";

export default function Providers({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FinanceProvider>
          {children}
          <Toaster position="top-center" richColors />
        </FinanceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
