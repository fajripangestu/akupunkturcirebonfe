import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://akupunkturcirebon.example"),
  title: {
    default: "Akupunktur Cirebon | Terapi Akupunktur dengan Jarum",
    template: "%s | Akupunktur Cirebon",
  },
  description:
    "Akupunktur Cirebon: kenali terapi menggunakan jarum halus steril sekali pakai, proses konsultasi, dan layanan akupunktur di Cirebon.",
  keywords: [
    "akupunktur Cirebon",
    "terapi jarum akupunktur Cirebon",
    "klinik akupunktur Cirebon",
    "konsultasi akupunktur Cirebon",
    "jarum steril akupunktur",
  ],
  openGraph: {
    title: "Akupunktur Cirebon | Terapi Akupunktur dengan Jarum",
    description:
      "Informasi dan konsultasi terapi akupunktur menggunakan jarum halus di Cirebon.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
