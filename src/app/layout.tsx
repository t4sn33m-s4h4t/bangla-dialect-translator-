import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bangla Dialect Translator — বাংলা উপভাষা অনুবাদক",
  description: "Translate between Bangladeshi dialects and Standard Bangla: Noakhali, Barishal, Chittagong, Sylhet, Mymensingh, Rangpur and Dhakaiya.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
