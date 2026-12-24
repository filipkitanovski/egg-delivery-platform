import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Свежи јајца со достава до дома | ЈајцеДоДома",
    template: "%s | ЈајцеДоДома",
  },
  description:
    "Нарачајте свежи јајца онлајн со достава до вашиот дом во Северна Македонија. Пакувања од 10, 15 и 30 јајца, плаќање при достава.",
  keywords: ["свежи јајца", "домашни јајца", "нарачка на јајца", "јајца со достава", "достава на јајца Скопје"],
  openGraph: {
    type: "website",
    locale: "mk_MK",
    siteName: "ЈајцеДоДома",
    title: "Свежи јајца, директно до вашиот дом",
    description: "Пакувања од 10, 15 и 30 свежи јајца со достава до дома. Плаќање при достава.",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="mk" className={manrope.variable}>
      <body className="font-sans antialiased">
        <CartProvider>
          <Header storeName={settings.store_name} />
          <main className="min-h-[60vh]">{children}</main>
          <Footer settings={settings} />
        </CartProvider>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
