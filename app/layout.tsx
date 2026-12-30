import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Tipografía de marca (manual AXIOMA AI, §5: "Arial, Helvetica o Inter"). next/font/google
// ya viene con Next.js, no es una dependencia nueva.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "TaskFlow AI", template: "%s · TaskFlow AI" },
  description: "Tienda con catálogo, carrito y un agente de ventas y soporte, construida con agentes de IA.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-dvh bg-fondo text-texto antialiased">{children}</body>
    </html>
  );
}
