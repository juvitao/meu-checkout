import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lever Checkout — Pagamento Seguro",
  description:
    "Finalize sua compra com segurança. Checkout otimizado por Lever.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
