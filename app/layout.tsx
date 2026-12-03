import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SyncStatusBanner from "@/components/SyncStatusBanner";
import { EnergyProvider } from "@/lib/EnergyContext";
import { AuthProvider } from "@/lib/AuthContext";
import ProtectedLayout from "@/components/ProtectedLayout";

// Texto: Plus Jakarta Sans. Cifras y datos: JetBrains Mono. Autoalojadas por next/font (sin @import bloqueante).
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "claudeEnergía — Análisis HC/HP",
  description: "Dashboard de análisis energético con tarifas Heures Creuses y Heures Pleines",
  keywords: ["energía", "HC", "HP", "kWh", "consumo eléctrico", "análisis"],
};

/** iPhone: ocupa toda la pantalla (notch) y tiñe la barra del navegador con el color de la cabecera. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1220",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="flex flex-col min-h-dvh antialiased font-sans">
        <AuthProvider>
          <EnergyProvider>
            <ProtectedLayout>
              <SyncStatusBanner />
              <Navbar />
              <main id="main-content" className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
                <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
                  {children}
                </div>
              </main>
            </ProtectedLayout>
          </EnergyProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
