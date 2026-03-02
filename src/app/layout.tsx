import type { Metadata } from "next";
import { AIGatewayProvider } from "@/lib/ai-gateway-context";
import { WelcomeModal } from "@/components/welcome-modal";
import "./globals.css";

export const metadata: Metadata = {
  title: "DBX - UC-first AI Gateway",
  description: "Mock Databricks workspace UI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <AIGatewayProvider>
          {children}
          <WelcomeModal />
        </AIGatewayProvider>
      </body>
    </html>
  );
}
