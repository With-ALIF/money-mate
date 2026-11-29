import "../styles.css";
import Providers from "./providers";

export const metadata = {
  title: {
    default: "Money Mate — Daily Income & Expense Tracker",
    template: "%s — Money Mate",
  },
  description:
    "Personal finance manager for Bangladesh: Cash, Bkash, Nagad, Rocket and bank accounts.",
  applicationName: "MoneyMate",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MoneyMate",
  },
  openGraph: {
    title: "Money Mate — Daily Income & Expense Tracker",
    description: "Track daily income, expenses, wallets, loans and savings goals in one place.",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MoneyMate — Personal Finance Manager",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Money Mate — Daily Income & Expense Tracker",
    description: "Track daily income, expenses, wallets, loans and savings goals in one place.",
    images: ["/og-image.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563eb",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
