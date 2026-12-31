import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AsistenteChat } from "@/components/asistente/chat-widget";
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
    // suppressHydrationWarning: extensiones del navegador (Grammarly, LanguageTool, QuillBot...)
    // inyectan atributos en <html> y en <body> antes de que React hidrate; sin esto, Next.js
    // marca un falso mismatch de hidratación que no es un bug de la app (no oculta un mismatch
    // real de contenido, solo de atributos en estos dos nodos).
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-dvh bg-fondo text-texto antialiased" suppressHydrationWarning>
        {children}
        <AsistenteChat />
      </body>
    </html>
  );
}
