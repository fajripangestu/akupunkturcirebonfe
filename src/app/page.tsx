"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE } from "@/lib/api-client";

const whatsapp = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "628112400505"}?text=Halo%20Akupunktur%20Cirebon%2C%20saya%20ingin%20bertanya%20tentang%20terapi%20akupunktur.`;
const maps = process.env.NEXT_PUBLIC_MAPS_URL ?? "https://maps.app.goo.gl/nUHQkSucFtaqigmT6?g_st=awb";
const clinicAddress = process.env.NEXT_PUBLIC_CLINIC_ADDRESS ?? "Jl. Kenanga - Cemp. No.1, RT.02/RW.04, Kedungmuara, Kec. Sumber, Kabupaten Cirebon, Jawa Barat 45617";
const clinicMapLabel = process.env.NEXT_PUBLIC_CLINIC_ADDRESS_SHORT ?? "Kedungmuara, Sumber, Kabupaten Cirebon";
const clinicSchema = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: "Akupunktur Cirebon",
  description: "Layanan konsultasi dan terapi akupunktur menggunakan jarum steril sekali pakai di Cirebon.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://akupunkturcirebon.example",
  address: {
    "@type": "PostalAddress",
    streetAddress: clinicAddress,
    addressLocality: "Kedungmuara, Kecamatan Sumber, Kabupaten Cirebon",
    addressRegion: "Jawa Barat",
    postalCode: "45617",
    addressCountry: "ID",
  },
  openingHours: "Mo-Sa 09:00-19:00",
  medicalSpecialty: "Acupuncture",
};

const articles = [
  {
    slug: "mengenal-akupunktur",
    category: "Mengenal Akupunktur",
    title: "Bagaimana Akupunktur Menggunakan Jarum Halus?",
    date: "18 November 2026",
    read: "5 menit baca",
    image: "/images/acupuncture-care.jpg",
    color: "mint",
  },
  {
    slug: "persiapan-sesi-akupunktur",
    category: "Tips Kesehatan",
    title: "Apa yang Perlu Disiapkan Sebelum Terapi Akupunktur Pertama?",
    date: "5 November 2026",
    read: "4 menit baca",
    image: "/images/acupuncture-session.jpg",
    color: "peach",
  },
  {
    slug: "keamanan-akupunktur-jarum",
    category: "Keamanan Terapi",
    title: "Keamanan Akupunktur: Jarum Steril dan Praktisi Terlatih",
    date: "22 Oktober 2026",
    read: "6 menit baca",
    image: "/images/acupuncture-care.jpg",
    color: "lavender",
  },
];

const testimonials = [
  {
    quote:
      "Tempatnya bersih dan tenang. Terapisnya menjelaskan setiap proses dengan sabar, jadi saya merasa nyaman sejak sesi pertama.",
    name: "Rina P.",
    detail: "Pasien akupunktur • Kesambi",
    rating: 5,
  },
  {
    quote:
      "Keluhan pegal di bahu saya terasa lebih ringan setelah beberapa kali terapi. Jadwalnya juga fleksibel dan mudah dibuat.",
    name: "Dedi S.",
    detail: "Pasien terapi nyeri • Harjamukti",
    rating: 5,
  },
  {
    quote:
      "Pelayanannya ramah, konsultasinya tidak terburu-buru. Senang ada klinik dengan suasana nyaman di Cirebon.",
    name: "Maya R.",
    detail: "Pasien akupunktur • Kedawung",
    rating: 5,
  },
];

type ArticleItem = (typeof articles)[number];
type TestimonialItem = (typeof testimonials)[number];

const services = [
  { icon: "✳", title: "Terapi Akupunktur", text: "Jarum steril sekali pakai yang sangat halus ditempatkan pada titik tertentu setelah konsultasi." },
  { icon: "⌁", title: "Konsultasi Keluhan", text: "Diskusikan keluhan, riwayat kesehatan, dan apakah terapi akupunktur sesuai untuk Anda." },
  { icon: "◌", title: "Perawatan yang Aman", text: "Praktisi terlatih menjelaskan setiap tahap dan memperhatikan kebersihan serta kenyamanan." },
];

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

export default function Home() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [articleItems, setArticleItems] = useState<ArticleItem[]>(articles);
  const [testimonialItems, setTestimonialItems] = useState<TestimonialItem[]>(testimonials);
  const [contentNotice, setContentNotice] = useState("");
  const [mockArticles, setMockArticles] = useState(true);
  const [mockTestimonials, setMockTestimonials] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadContent() {
      try {
        const [articleResponse, testimonialResponse] = await Promise.all([
          fetch(`${API_BASE}/articles`, { credentials: "include" }),
          fetch(`${API_BASE}/testimonials`, { credentials: "include" }),
        ]);
        if (!articleResponse.ok || !testimonialResponse.ok) {
          const response = !articleResponse.ok ? articleResponse : testimonialResponse;
          const payload = await response.json().catch(() => null);
          throw new Error(payload?.message ?? payload?.error ?? "Konten terbaru belum dapat dimuat.");
        }
        const [articleData, testimonialData] = await Promise.all([
          articleResponse.json(),
          testimonialResponse.json(),
        ]);
        if (!active) return;
        if (articleData.length) {
          setArticleItems(articleData.map((item: { title: string; slug: string; category: string; createdAt: string }, index: number) => ({
            slug: item.slug,
            title: item.title,
            category: item.category,
            date: new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(item.createdAt)),
            read: "5 menit baca",
            image: articles[index % articles.length].image,
            color: articles[index % articles.length].color,
          })));
          setMockArticles(false);
        }
        if (testimonialData.length) {
          setTestimonialItems(testimonialData.map((item: { name: string; treatment: string; content: string; rating: number }) => ({
            quote: item.content,
            name: item.name,
            detail: item.treatment,
            rating: item.rating,
          })));
          setMockTestimonials(false);
        }
      } catch (loadError) {
        if (active) setContentNotice(loadError instanceof Error ? loadError.message : "Konten contoh ditampilkan.");
      }
    }
    void loadContent();
    return () => { active = false; };
  }, []);

  function toggleTheme() {
    setDark((current) => !current);
  }

  return (
    <main className={dark ? "site dark-mode" : "site"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clinicSchema) }} />
      <div className="announcement">
        <span className="announcement-dot" /> Terapi akupunktur dengan jarum steril sekali pakai
        <a href={whatsapp}>Tanya sesi akupunktur <Arrow /></a>
      </div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Akupunktur Cirebon, beranda">
          <span className="brand-mark">a<span>+</span></span>
          <span>akupunktur<span className="brand-city">cirebon</span></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Buka menu" aria-expanded={menuOpen}>
          <span /><span />
        </button>
        <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Navigasi utama">
          <a href="#layanan" onClick={() => setMenuOpen(false)}>Layanan</a>
          <a href="#tentang" onClick={() => setMenuOpen(false)}>Tentang Kami</a>
          <a href="#testimoni" onClick={() => setMenuOpen(false)}>Testimoni</a>
          <Link href="/artikel" onClick={() => setMenuOpen(false)}>Artikel</Link>
          <a className="mobile-nav-cta" href="#kontak">Hubungi Kami <Arrow /></a>
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={dark ? "Gunakan mode terang" : "Gunakan mode gelap"} title={dark ? "Mode terang" : "Mode gelap"}>
            {dark ? "☀" : "☾"}
          </button>
          <a className="button button-dark header-cta" href="#kontak">Buat Janji <Arrow /></a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> AKUPUNKTUR CIREBON</div>
          <h1>Akupunktur<br />dengan <em>jarum.</em></h1>
          <p className="hero-description">Kenali terapi akupunktur: jarum sangat halus dan steril sekali pakai ditempatkan pada titik tertentu oleh praktisi terlatih. Mulai dengan konsultasi untuk membahas kebutuhan dan keamanannya.</p>
          <div className="hero-actions">
            <a className="button button-dark" href={whatsapp} target="_blank" rel="noreferrer">Tanya Terapi Akupunktur <Arrow /></a>
            <a className="text-link" href="#layanan">Cara kerja terapi <Arrow /></a>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack" aria-hidden="true"><span>R</span><span>D</span><span>M</span><span>+</span></div>
            <div><strong>Diawali konsultasi personal</strong><small>Informasi jelas sebelum terapi dimulai</small></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo" role="img" aria-label="Suasana ruang perawatan akupunktur yang tenang" />
          <div className="photo-caption"><span className="caption-icon">✳</span><span><strong>Terapi akupunktur personal</strong><small>Jarum steril, sesi terarah</small></span></div>
          <div className="hero-stamp"><span>CARE</span><span>WITH</span><strong>♡</strong></div>
          <div className="hero-number"><strong>01</strong><span>Perjalanan sehat<br />dimulai dari sini</span></div>
        </div>
        <span className="hero-deco deco-one">✳</span><span className="hero-deco deco-two">✳</span>
      </section>

      <section className="trust-strip" aria-label="Keunggulan klinik">
        <div><span className="trust-icon">✳</span><span>Tenaga profesional</span></div>
        <div><span className="trust-icon">⌂</span><span>Lokasi strategis</span></div>
        <div><span className="trust-icon">♡</span><span>Perawatan personal</span></div>
        <div><span className="trust-icon">◷</span><span>Jadwal fleksibel</span></div>
      </section>

      <section className="section services-section" id="layanan">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> TERAPI AKUPUNKTUR</div><h2>Mengenal terapi<br />dengan <em>jarum halus.</em></h2></div>
          <p>Akupunktur dilakukan dengan memasukkan jarum tipis steril pada titik tertentu. Konsultasi awal membantu membahas kondisi, manfaat, risiko, dan kesesuaian terapi untuk Anda.</p>
        </div>
        <div className="service-grid">
          {services.map((service, i) => <article className={`service-card service-${i + 1}`} key={service.title}>
            <span className="service-icon">{service.icon}</span><span className="service-number">0{i + 1}</span>
            <h3>{service.title}</h3><p>{service.text}</p><a className="round-arrow" href={whatsapp} aria-label={`Tanya tentang ${service.title}`}><Arrow diagonal /></a>
          </article>)}
        </div>
      </section>

      <section className="about-section" id="tentang">
        <div className="about-photo" role="img" aria-label="Ruang konsultasi Akupunktur Cirebon"><div className="about-note"><strong>Pelan-pelan,</strong><span>lebih baik setiap hari.</span><span className="note-spark">✳</span></div></div>
        <div className="about-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> MENGENAL AKUPUNKTUR</div>
          <h2>Terapi jarum,<br />dengan <em>penjelasan jelas.</em></h2>
          <p>Dalam akupunktur, praktisi terlatih memasukkan jarum yang sangat tipis ke kulit pada titik tertentu. Jumlah dan lokasi jarum bergantung pada konsultasi serta penilaian praktisi. Jarum harus steril dan sekali pakai.</p>
          <ul className="check-list"><li><span>✓</span> Riwayat kesehatan dibahas terlebih dahulu</li><li><span>✓</span> Jarum steril sekali pakai</li><li><span>✓</span> Tanyakan manfaat, risiko, dan pilihan lain</li></ul>
          <a className="text-link" href={maps} target="_blank" rel="noreferrer">Kenali lokasi kami <Arrow diagonal /></a>
        </div>
      </section>

      <section className="testimonial-section" id="testimoni">
        <div className="section-heading testimonial-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> PENGALAMAN PASIEN</div><h2>Pengalaman<br /><em>terapi akupunktur.</em></h2></div>
          <div className="review-rating"><span>{mockTestimonials ? "" : "★★★★★"}</span><strong>{mockTestimonials ? "Contoh" : `${(testimonialItems.reduce((total, item) => total + item.rating, 0) / testimonialItems.length).toFixed(1)}/5`}</strong><small>{mockTestimonials ? "Tampilan mockup ulasan" : "Rating ulasan terbit"}</small></div>
        </div>
        <div className="testimonial-grid">{testimonialItems.map((item, i) => <article className="testimonial-card" key={item.name}>
          <div className="quote-mark">“</div><div className="stars" aria-label={`${item.rating} dari 5 bintang`}>{"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}</div><blockquote>{item.quote}</blockquote>
          <div className="patient"><span className={`patient-avatar patient-${i + 1}`}>{item.name.charAt(0)}</span><span><strong>{item.name}</strong><small>{item.detail}</small></span></div>
        </article>)}</div>
        {mockTestimonials && <p className="mock-notice">Testimoni ini hanya contoh mockup, bukan ulasan pasien nyata. Ulasan asli hanya ditampilkan dengan izin.</p>}
      </section>

      <section className="article-section" id="artikel">
        <div className="section-heading article-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> PANDUAN AKUPUNKTUR</div><h2>Kenali terapi<br /><em>akupunktur.</em></h2></div>
          <Link className="text-link" href="/artikel">Lihat semua artikel <Arrow /></Link>
        </div>
        <div className="article-grid">{articleItems.map(article => <article className="article-card" key={article.title}>
          <Link href={`/artikel/${article.slug}`} className={`article-image article-${article.color}`} style={{ backgroundImage: `url(${article.image})` }} aria-label={article.title}><span className="article-tag">{article.category}</span></Link>
          <div className="article-meta">{article.date}<span />{article.read}</div><h3><Link href={`/artikel/${article.slug}`}>{article.title}</Link></h3><Link className="article-more" href={`/artikel/${article.slug}`}>Baca artikel <Arrow /></Link>
        </article>)}</div>
        {mockArticles && <p className="mock-notice">Artikel yang tampil adalah konten contoh dan perlu ditinjau sebelum publikasi.</p>}
      </section>

      <section className="contact-section" id="kontak">
        <div className="contact-copy"><div className="eyebrow"><span className="eyebrow-line" /> KONSULTASI AKUPUNKTUR</div><h2>Punya pertanyaan<br />tentang <em>terapi jarum?</em></h2><p>Tanyakan cara kerja akupunktur, konsultasi awal, kebersihan jarum, dan apakah terapi sesuai untuk kondisi Anda.</p>
          <div className="contact-actions"><a className="button button-light" href={whatsapp} target="_blank" rel="noreferrer">Tanya via WhatsApp <Arrow diagonal /></a></div>
        </div>
        <div className="contact-card">
          <a href={maps} target="_blank" rel="noreferrer" className="map-preview" aria-label="Buka lokasi Akupunktur Cirebon di Google Maps"><span className="map-label"><span>⌖</span> {clinicMapLabel} <Arrow diagonal /></span><span className="map-pin">✳</span></a>
          <div className="clinic-info"><div><small>ALAMAT</small><p>{clinicAddress}</p></div><div><small>JAM OPERASIONAL</small><p>Senin – Sabtu, 09.00 – 19.00<br />Minggu & hari libur: tutup</p></div></div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark">a<span>+</span></span><span>akupunktur<span className="brand-city">cirebon</span></span></a>
        <p>Terapi akupunktur dengan jarum halus di Cirebon.</p>
        <div className="footer-links"><a href="#layanan">Layanan</a><a href="#tentang">Tentang</a><a href="#testimoni">Testimoni</a><Link href="/artikel">Artikel</Link></div>
        <small>© 2026 Akupunktur Cirebon. Informasi di situs ini bukan pengganti konsultasi tenaga kesehatan.</small>
      </footer>
      {contentNotice && <p className="content-notice" role="status">Menampilkan konten contoh. {contentNotice}</p>}
      <a className="floating-whatsapp" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Hubungi kami melalui WhatsApp"><span>◉</span></a>
    </main>
  );
}
