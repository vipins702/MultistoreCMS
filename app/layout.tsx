import type { Metadata } from "next";
import { Albert_Sans, Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/contexts/CartContext";
import ToastProvider from "@/components/ToastProvider";
import AuthProvider from "@/components/AuthProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const albertSans = Albert_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  variable: "--font-albert-sans",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  variable: "--font-outfit",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "StoreFleet - Turn your Instagram into a store",
  description: "Online stores for Instagram sellers. Import your posts as products, take UPI, cash on delivery and WhatsApp orders.",
  keywords: ["instagram store", "online store for instagram sellers", "home bakery website", "jewellery store website", "create online store", "StoreFleet"],
  openGraph: {
    title: "StoreFleet - Turn your Instagram into a store",
    description: "Import your Instagram posts as products and take orders by UPI, cash on delivery or WhatsApp.",
    type: "website",
    siteName: "StoreFleet",
  },
  twitter: {
    card: "summary_large_image",
    title: "StoreFleet - Turn your Instagram into a store",
    description: "Import your Instagram posts as products and take orders by UPI, cash on delivery or WhatsApp.",
  }
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        {/* Font Awesome for theme icons */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          crossOrigin="anonymous"
        />
        {/* Google Fonts */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className={`${albertSans.variable} ${outfit.variable} ${playfair.variable} font-sans antialiased`} suppressHydrationWarning>
        <AuthProvider session={session}>
          <CartProvider>
            {children}
            <ToastProvider />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
