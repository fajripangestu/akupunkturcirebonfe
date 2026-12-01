import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { API_BASE } from "@/lib/api-client";

export const instant = false;

type Article = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  createdAt?: string;
};

const examples: Record<string, Article> = {
  "mengenal-akupunktur": {
    slug: "mengenal-akupunktur",
    category: "Mengenal Akupunktur",
    title: "Bagaimana Akupunktur Menggunakan Jarum Halus?",
    summary: "Mengenal proses terapi akupunktur, penggunaan jarum steril sekali pakai, dan konsultasi dengan praktisi terlatih.",
    content: "<p>Akupunktur adalah metode perawatan yang melibatkan penempatan jarum sangat tipis ke kulit pada titik tertentu di tubuh. Jarum akupunktur seharusnya steril dan sekali pakai. Prosedur dilakukan oleh praktisi terlatih setelah membahas kondisi dan riwayat kesehatan pasien.</p><h2>Apa yang terjadi saat konsultasi?</h2><p>Praktisi akan menanyakan keluhan, tujuan perawatan, riwayat kesehatan, dan obat yang sedang digunakan. Anda dapat bertanya mengenai lokasi penusukan, sensasi yang mungkin dirasakan, manfaat yang diharapkan, risiko, serta pilihan perawatan lain.</p><p>Respons tiap orang dapat berbeda dan akupunktur tidak menjamin kesembuhan. Artikel ini adalah mockup edukasi, bukan saran medis atau pengganti pemeriksaan tenaga kesehatan.</p>",
  },
  "persiapan-sesi-akupunktur": {
    slug: "persiapan-sesi-akupunktur",
    category: "Tips Kesehatan",
    title: "Apa yang Perlu Disiapkan Sebelum Terapi Akupunktur Pertama?",
    summary: "Informasi kesehatan yang perlu dibahas dan pertanyaan seputar jarum yang bisa Anda sampaikan saat konsultasi.",
    content: "<p>Sebelum terapi akupunktur, siapkan informasi tentang keluhan, riwayat kesehatan, alergi, dan obat atau suplemen yang sedang digunakan. Sampaikan juga jika Anda mudah mengalami perdarahan, sedang hamil, atau memiliki kekhawatiran tentang jarum.</p><h2>Tanyakan tentang prosedur jarum</h2><p>Pastikan praktisi menjelaskan prosedur dan menggunakan jarum steril sekali pakai. Anda berhak bertanya tentang kebersihan, potensi efek samping, manfaat yang realistis, serta pilihan perawatan lain sebelum memutuskan.</p><p>Konten ini adalah mockup edukasi dan bukan pengganti konsultasi tenaga kesehatan.</p>",
  },
  "keamanan-akupunktur-jarum": {
    slug: "keamanan-akupunktur-jarum",
    category: "Keamanan Terapi",
    title: "Keamanan Akupunktur: Jarum Steril dan Praktisi Terlatih",
    summary: "Kenali praktik kebersihan jarum, risiko yang perlu ditanyakan, serta pentingnya memilih praktisi yang terlatih.",
    content: "<p>Akupunktur melibatkan jarum yang menembus kulit, sehingga kebersihan dan teknik yang benar penting. Tanyakan apakah jarum steril sekali pakai dan pastikan prosedur dilakukan oleh praktisi dengan pelatihan serta kewenangan yang sesuai.</p><h2>Bahas kondisi kesehatan terlebih dahulu</h2><p>Beritahu praktisi tentang kondisi kesehatan, obat yang digunakan, risiko perdarahan, atau kehamilan. Efek samping ringan seperti nyeri lokal atau memar dapat terjadi; risiko lain bergantung pada kondisi dan prosedur. Minta penjelasan dan cari bantuan medis jika mengalami gejala yang mengkhawatirkan.</p><p>Akupunktur tidak menjamin kesembuhan dan tidak seharusnya menggantikan perawatan medis yang diperlukan. Artikel ini adalah mockup edukasi yang perlu ditinjau tenaga kesehatan.</p>",
  },
};

async function getArticle(slug: string): Promise<{ article?: Article; isMock: boolean }> {
  try {
    const response = await fetch(`${API_BASE}/articles/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (response.ok) return { article: await response.json(), isMock: false };
    if (response.status === 404) return { article: examples[slug], isMock: true };
    return { article: examples[slug], isMock: true };
  } catch {
    return { article: examples[slug], isMock: true };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getArticle(slug);
  if (!article) return { title: "Artikel tidak ditemukan" };
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/artikel/${article.slug}` },
    openGraph: { type: "article", title: article.title, description: article.summary },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { article, isMock } = await getArticle(slug);
  if (!article) notFound();

  return (
    <main className="content-page">
      <header className="content-header">
        <Link className="brand" href="/">
          <span className="brand-mark">a<span>+</span></span>
          <span>akupunktur<span className="brand-city">cirebon</span></span>
        </Link>
        <Link href="/artikel">← Semua artikel</Link>
      </header>
      <article className="article-detail">
        <Link className="article-detail-category" href="/artikel">{article.category}</Link>
        <h1>{article.title}</h1>
        <p className="article-detail-summary">{article.summary}</p>
        {isMock && <p className="mock-notice">Konten contoh. Artikel kesehatan perlu ditinjau tenaga kesehatan sebelum diterbitkan.</p>}
        <div className="article-detail-body" dangerouslySetInnerHTML={{ __html: article.content }} />
        <aside className="article-health-note">
          Informasi ini bersifat edukatif dan bukan pengganti konsultasi, diagnosis, atau perawatan oleh tenaga kesehatan.
        </aside>
        <Link className="article-more" href="/artikel">← Kembali ke artikel</Link>
      </article>
      <footer className="content-footer">Akupunktur Cirebon · Artikel edukasi akupunktur</footer>
    </main>
  );
}
