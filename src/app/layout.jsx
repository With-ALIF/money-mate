import "../styles.css";
import Providers from "./providers";

export const metadata = {
  metadataBase: new URL("https://bdmoneymate.vercel.app"),
  title: {
    default: "MoneyMate — Personal Finance & Expense Tracker for Bangladesh",
    template: "%s — MoneyMate",
  },
  description:
    "Track daily income, expenses, and wallet balances across Cash, bKash, Nagad, Rocket, and Bank accounts with real-time analytics in Bangladesh.",
  applicationName: "MoneyMate",
  keywords: [
    "MoneyMate",
    "Abdullah Al Khalid Alif",
    "expense tracker bangladesh",
    "personal finance bangladesh",
    "daily expense tracker",
    "bKash money tracker",
    "nagad expense manager",
    "bangladesh income expense",
    "money manager bd",
    "taka tracker",
  ],
  authors: [{ name: "MoneyMate Team", url: "https://bdmoneymate.vercel.app" }],
  creator: "MoneyMate",
  publisher: "MoneyMate",
  manifest: "/manifest.webmanifest",
  verification: {
    google: "JFbU2IpopWqtQTWEAUqQUabxqY3wnq404peb49lRH64",
  },
  alternates: {
    canonical: "/",
  },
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
    title: "MoneyMate — Personal Finance & Expense Tracker for Bangladesh",
    description:
      "Track daily income, expenses, and wallet balances across Cash, bKash, Nagad, Rocket, and Bank accounts with real-time analytics.",
    url: "https://bdmoneymate.vercel.app",
    siteName: "MoneyMate",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MoneyMate — Personal Finance & Expense Tracker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MoneyMate — Personal Finance & Expense Tracker for Bangladesh",
    description:
      "Track daily income, expenses, and wallet balances across Cash, bKash, Nagad, Rocket, and Bank accounts with real-time analytics.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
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
