import type { Metadata } from "next";
import { Lora, Manrope } from "next/font/google";
import "./globals.css";

const lora = Lora({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Garden-Book — Справочник садовых культур и календарь работ по регионам",
  description:
    "Пополняемый атлас садовых культур: посадка, обрезка, уход, обработки от болезней и вредителей с учётом климатического региона, реальными фото-анимациями и медиагалереей.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${lora.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
