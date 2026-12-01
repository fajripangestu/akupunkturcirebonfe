import type { Metadata } from "next";
import Link from "next/link";
import ArticleCatalogue from "@/components/article-catalogue";

export const metadata: Metadata = {
  title: "Artikel Akupunktur dan Terapi Jarum di Cirebon",
  description:
    "Baca panduan tentang cara kerja terapi akupunktur, penggunaan jarum steril, konsultasi, dan keamanan terapi jarum di Cirebon.",
  alternates: { canonical: "/artikel" },
};

const articles = [
  {
    slug: "mengenal-akupunktur",
    category: "Mengenal Akupunktur",
    title: "Bagaimana Akupunktur Menggunakan Jarum Halus?",
    date: "12 Mei 2025",
    summary:
      "Mengenal proses terapi akupunktur, penggunaan jarum steril sekali pakai, dan konsultasi dengan praktisi terlatih.",
    image: "/images/acupuncture-care.jpg",
    color: "mint",
  },
  {
    slug: "persiapan-sesi-akupunktur",
    category: "Tips Kesehatan",
    title: "Apa yang Perlu Disiapkan Sebelum Terapi Akupunktur Pertama?",
    date: "28 April 2025",
    summary:
      "Informasi kesehatan yang perlu dibahas dan pertanyaan seputar jarum yang bisa Anda sampaikan saat konsultasi.",
    image: "/images/acupuncture-session.jpg",
    color: "peach",
  },
  {
    slug: "keamanan-akupunktur-jarum",
    category: "Keamanan Terapi",
    title: "Keamanan Akupunktur: Jarum Steril dan Praktisi Terlatih",
    date: "10 April 2025",
    summary:
      "Kenali praktik kebersihan jarum, risiko yang perlu ditanyakan, serta pentingnya memilih praktisi yang terlatih.",
    image: "/images/acupuncture-care.jpg",
    color: "lavender",
  },
];

export default function ArticlesPage() {
  return (
    <main className="content-page">
      <header className="content-header">
        <Link className="brand" href="/">
          <span className="brand-mark">a<span>+</span></span>
          <span>akupunktur<span className="brand-city">cirebon</span></span>
        </Link>
        <Link href="/">← Kembali ke beranda</Link>
      </header>
      <section className="content-hero">
        <div className="eyebrow" style={{ justifyContent: "center" }}>
          <span className="eyebrow-line" /> JURNAL SEHAT
        </div>
        <h1>Wawasan untuk<br /><em>hari yang lebih baik.</em></h1>
        <p>Panduan ringkas seputar terapi akupunktur menggunakan jarum.</p>
      </section>
      <ArticleCatalogue examples={articles} />
      <footer className="content-footer">
        Informasi ini bersifat edukatif, bukan pengganti konsultasi tenaga kesehatan.
      </footer>
    </main>
  );
}
