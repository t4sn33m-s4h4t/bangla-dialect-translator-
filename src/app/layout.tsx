import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bangla Dialect Translator — বাংলা উপভাষা অনুবাদক",
  description: "Translate between Bangladeshi dialects and Standard Bangla: Noakhali, Barishal, Chittagong, Sylhet, Mymensingh, Rangpur and Dhakaiya.",
  icons: { icon: "/favicon.svg" },
  metadataBase: new URL("https://bangla-dialect-translator.vercel.app"),
  openGraph: {
    title: "Bangla Dialect Translator — বাংলা উপভাষা অনুবাদক",
    description: "Translate between Bangladeshi dialects and Standard Bangla: Noakhali, Barishal, Chittagong, Sylhet, Mymensingh, Rangpur and Dhakaiya.",
    url: "https://bangla-dialect-translator.vercel.app",
    siteName: "Bangla Dialect Translator",
    type: "website",
    images: [
      {
        url: "https://raw.githubusercontent.com/t4sn33m-s4h4t/bangla-dialect-translator-/main/screenshot.png",
        width: 1280,
        height: 800,
        alt: "Bangla Dialect Translator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bangla Dialect Translator — বাংলা উপভাষা অনুবাদক",
    description: "Translate between Bangladeshi dialects and Standard Bangla: Noakhali, Barishal, Chittagong, Sylhet, Mymensingh, Rangpur and Dhakaiya.",
    images: ["https://raw.githubusercontent.com/t4sn33m-s4h4t/bangla-dialect-translator-/main/screenshot.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
