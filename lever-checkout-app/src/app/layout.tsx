import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lever Checkout — Pagamento Seguro",
  description:
    "Finalize sua compra com segurança. Checkout otimizado com proteção SSL 256-bit por Lever.",
  keywords: ["checkout", "pagamento seguro", "compra online", "pix", "cartão de crédito", "boleto"],
  authors: [{ name: "Lever Checkout" }],
  openGraph: {
    title: "Lever Checkout — Pagamento Seguro",
    description: "Finalize sua compra com segurança. Checkout otimizado por Lever.",
    type: "website",
    locale: "pt_BR",
  },
  robots: {
    index: false, // checkout pages shouldn't be indexed
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#D9383A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased font-[Inter,system-ui,sans-serif]">{children}</body>
    </html>
  );
}
