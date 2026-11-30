import type { Metadata, Viewport } from "next";
import { RegisterSW } from "@/components/RegisterSW";
import "./globals.css";

export const metadata: Metadata = {
  title: "EZ Agent Secretary",
  description: "An open-source Secretary agent you can install and run yourself. Made by EZTeck.",
  applicationName: "EZ Agent Secretary",
  appleWebApp: { capable: true, title: "EZ Agent", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#100B1F",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
