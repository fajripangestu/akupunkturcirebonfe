"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE } from "@/lib/api-client";

type ArticleItem = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  date: string;
  image: string;
  color: string;
};

const images = [
  { image: "/images/acupuncture-care.jpg", color: "mint" },
  { image: "/images/acupuncture-session.jpg", color: "peach" },
  { image: "/images/acupuncture-care.jpg", color: "lavender" },
];

export default function ArticleCatalogue({ examples }: { examples: ArticleItem[] }) {
  const [articles, setArticles] = useState(examples);
  const [notice, setNotice] = useState("");
  const [mockContent, setMockContent] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/articles`)
      .then(async (response) => {
        if (!response.ok) {
          const error = await response.json().catch(() => null);
          throw new Error(error?.message ?? "Konten contoh sedang ditampilkan.");
        }
        return response.json();
      })
      .then((items: Array<{ slug: string; title: string; category: string; summary: string; createdAt: string }>) => {
        if (!active || !items.length) return;
        setArticles(items.map((item, index) => ({
          ...item,
          date: new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(item.createdAt)),
          ...images[index % images.length],
        })));
        setMockContent(false);
      })
      .catch((error: unknown) => {
        if (active) setNotice(error instanceof Error ? error.message : "Konten contoh sedang ditampilkan.");
      });
    return () => { active = false; };
  }, []);

  return (
    <>
      <section className="content-articles" aria-label="Artikel kesehatan">
        {articles.map((article) => (
          <article className="content-article" key={article.slug}>
            <Link href={`/artikel/${article.slug}`} className={`article-image article-${article.color}`}
              style={{ backgroundImage: `url(${article.image})` }}
              aria-label={article.title}>
              <span className="article-tag">{article.category}</span>
            </Link>
            <div className="article-meta">{article.date}<span />5 menit baca</div>
            <h2><Link href={`/artikel/${article.slug}`}>{article.title}</Link></h2>
            <p>{article.summary}</p>
            <Link className="article-more" href={`/artikel/${article.slug}`}>Baca artikel <span>→</span></Link>
          </article>
        ))}
      </section>
      {mockContent && <p className="catalogue-notice">Menampilkan artikel contoh. Konten perlu ditinjau sebelum diterbitkan.</p>}
      {notice && <p className="catalogue-notice" role="status">Artikel contoh ditampilkan — {notice}</p>}
    </>
  );
}
