"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";
import { API_BASE } from "@/lib/api-client";

type Article = {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  published: boolean;
};

type Testimonial = {
  id: string;
  name: string;
  treatment: string;
  content: string;
  rating: number;
  published: boolean;
};

type ArticleForm = Omit<Article, "id">;
type TestimonialForm = Omit<Testimonial, "id">;
type Section = "articles" | "testimonials";

async function readError(response: Response) {
  const result = await response.json().catch(() => null);
  if (typeof result?.message === "string") return result.message;
  if (typeof result?.error === "string") return result.error;
  return "Permintaan gagal. Silakan coba lagi.";
}

function RichTextEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || "<p></p>",
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== (value || "<p></p>")) {
      editor.commands.setContent(value || "<p></p>");
    }
  }, [editor, value]);

  return (
    <div>
      <div className="editor-toolbar">
        <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()} disabled={!editor}>Tebal</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} disabled={!editor}>Miring</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()} disabled={!editor}>Daftar</button>
      </div>
      <EditorContent editor={editor} className="admin-editor" />
    </div>
  );
}

export default function AdminPanel({ secretPath }: { secretPath: string }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [section, setSection] = useState<Section>("articles");
  const [articles, setArticles] = useState<Article[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [articleContent, setArticleContent] = useState("<p></p>");
  const articleForm = useForm<ArticleForm>({
    defaultValues: { title: "", slug: "", category: "", summary: "", content: "<p></p>", published: false },
  });
  const testimonialForm = useForm<TestimonialForm>({
    defaultValues: { name: "", treatment: "", content: "", rating: 5, published: false },
  });
  async function loadContent() {
    const [articleResponse, testimonialResponse] = await Promise.all([
      fetch(`${API_BASE}/admin/articles`, { credentials: "include" }),
      fetch(`${API_BASE}/admin/testimonials`, { credentials: "include" }),
    ]);
    if (!articleResponse.ok) throw new Error(await readError(articleResponse));
    if (!testimonialResponse.ok) throw new Error(await readError(testimonialResponse));
    const [articleData, testimonialData] = await Promise.all([
      articleResponse.json(),
      testimonialResponse.json(),
    ]);
    setArticles(articleData);
    setTestimonials(testimonialData);
    setAuthenticated(true);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${API_BASE}/admin/articles`, { credentials: "include" }),
      fetch(`${API_BASE}/admin/testimonials`, { credentials: "include" }),
    ])
      .then(async ([articleResponse, testimonialResponse]) => {
        if (!articleResponse.ok || !testimonialResponse.ok) return;
        const [articleData, testimonialData] = await Promise.all([
          articleResponse.json(),
          testimonialResponse.json(),
        ]);
        if (!active) return;
        setArticles(articleData);
        setTestimonials(testimonialData);
        setAuthenticated(true);
      })
      .catch(() => {
        if (active) setError("Tidak dapat memeriksa sesi admin. Periksa koneksi, lalu muat ulang.");
      });
    return () => { active = false; };
  }, []);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch(`${API_BASE}/admin/session`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secretPath, apiKey: formData.get("apiKey") }),
      });
      if (!response.ok) throw new Error(await readError(response));
      await loadContent();
      setNotice("Akses admin berhasil dibuka.");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Gagal membuka akses admin.");
    } finally {
      setLoading(false);
    }
  }

  function resetArticle() {
    setEditingId("");
    setArticleContent("<p></p>");
    articleForm.reset({ title: "", slug: "", category: "", summary: "", content: "<p></p>", published: false });
  }

  function resetTestimonial() {
    setEditingId("");
    testimonialForm.reset({ name: "", treatment: "", content: "", rating: 5, published: false });
  }

  function editArticle(article: Article) {
    setSection("articles");
    setEditingId(article.id);
    setArticleContent(article.content);
    articleForm.reset({
      title: article.title,
      slug: article.slug,
      category: article.category,
      summary: article.summary,
      content: article.content,
      published: article.published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editTestimonial(testimonial: Testimonial) {
    setSection("testimonials");
    setEditingId(testimonial.id);
    testimonialForm.reset({
      name: testimonial.name,
      treatment: testimonial.treatment,
      content: testimonial.content,
      rating: testimonial.rating,
      published: testimonial.published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitArticle(values: ArticleForm) {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(editingId ? `${API_BASE}/admin/articles/${editingId}` : `${API_BASE}/admin/articles`, {
        method: editingId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error(await readError(response));
      await loadContent();
      setNotice(editingId ? "Artikel berhasil diperbarui." : "Artikel berhasil ditambahkan.");
      resetArticle();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan artikel.");
    } finally {
      setLoading(false);
    }
  }

  async function submitTestimonial(values: TestimonialForm) {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(editingId ? `${API_BASE}/admin/testimonials/${editingId}` : `${API_BASE}/admin/testimonials`, {
        method: editingId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, rating: Number(values.rating) }),
      });
      if (!response.ok) throw new Error(await readError(response));
      await loadContent();
      setNotice(editingId ? "Testimoni berhasil diperbarui." : "Testimoni berhasil ditambahkan.");
      resetTestimonial();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan testimoni.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteItem(type: Section, id: string) {
    if (!window.confirm("Hapus konten ini? Tindakan ini tidak dapat dibatalkan.")) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_BASE}/admin/${type}/${id}`, { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error(await readError(response));
      await loadContent();
      setNotice(type === "articles" ? "Artikel berhasil dihapus." : "Testimoni berhasil dihapus.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus konten.");
    }
  }

  async function logout() {
    await fetch(`${API_BASE}/admin/session`, { method: "DELETE", credentials: "include" });
    setAuthenticated(false);
    setArticles([]);
    setTestimonials([]);
    setNotice("Anda telah keluar dari sesi admin.");
  }

  if (!authenticated) {
    return (
      <main className="admin-page">
        <div className="admin-shell admin-login">
          <Link className="brand" href="/"><span className="brand-mark">a<span>+</span></span><span>akupunktur<span className="brand-city">cirebon</span></span></Link>
          <section className="admin-card">
            <h1>Akses admin</h1>
            <p>Masukkan API key untuk mengelola artikel dan testimoni. Sesi akses berlaku selama 30 menit.</p>
            <form onSubmit={handleLogin}>
              <label className="admin-field">API key
                <input name="apiKey" type="password" autoComplete="current-password" required />
              </label>
              <button className="admin-button" disabled={loading}>{loading ? "Memeriksa..." : "Buka panel admin"}</button>
            </form>
            {error && <p className="admin-status admin-error" role="alert">{error}</p>}
            {notice && <p className="admin-status admin-success" role="status">{notice}</p>}
          </section>
          <p className="admin-disclaimer">Halaman ini tidak tercantum pada navigasi publik.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <div className="admin-top">
          <div><p className="eyebrow">AKUPUNKTUR CIREBON</p><h1>Kelola konten</h1></div>
          <button className="admin-logout" onClick={logout}>Keluar</button>
        </div>
        <div className="admin-tabs">
          <button className={section === "articles" ? "active" : ""} onClick={() => { setSection("articles"); setEditingId(""); }}>Artikel ({articles.length})</button>
          <button className={section === "testimonials" ? "active" : ""} onClick={() => { setSection("testimonials"); setEditingId(""); }}>Testimoni ({testimonials.length})</button>
        </div>
        {error && <p className="admin-status admin-error" role="alert">{error}</p>}
        {notice && <p className="admin-status admin-success" role="status">{notice}</p>}

        {section === "articles" ? <>
          <section className="admin-card">
            <h2>{editingId ? "Ubah artikel" : "Tambah artikel"}</h2>
            <form onSubmit={articleForm.handleSubmit(submitArticle)}>
              <div className="admin-grid">
                <label className="admin-field">Judul
                  <input {...articleForm.register("title", { required: true })} onChange={(event) => {
                    articleForm.setValue("title", event.target.value);
                    if (!editingId) articleForm.setValue("slug", event.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                  }} />
                </label>
                <label className="admin-field">Slug URL
                  <input {...articleForm.register("slug", { required: true })} />
                </label>
                <label className="admin-field">Kategori
                  <input {...articleForm.register("category", { required: true })} placeholder="Tips Kesehatan" />
                </label>
                <label className="admin-field">Ringkasan
                  <input {...articleForm.register("summary", { required: true })} />
                </label>
              </div>
              <label className="admin-field">Isi artikel
                <RichTextEditor value={articleContent} onChange={(value) => {
                  setArticleContent(value);
                  articleForm.setValue("content", value, { shouldDirty: true });
                }} />
              </label>
              <label className="admin-checkbox"><input type="checkbox" {...articleForm.register("published")} /> Terbitkan artikel di situs</label>
              <div className="admin-form-actions">
                <button className="admin-button" disabled={loading}>{loading ? "Menyimpan..." : editingId ? "Simpan perubahan" : "Simpan artikel"}</button>
                {editingId && <button className="admin-button secondary" type="button" onClick={resetArticle}>Batal mengubah</button>}
              </div>
            </form>
          </section>
          <section className="admin-card">
            <h2>Daftar artikel</h2>
            {articles.length === 0 && <p className="admin-empty">Belum ada artikel. Tambahkan artikel di atas.</p>}
            {articles.map((article) => <div className="admin-record" key={article.id}>
              <span>{article.title}<small>{article.category} · {article.published ? "Terbit" : "Draf"} · /{article.slug}</small></span>
              <span className="admin-record-actions"><button className="admin-button secondary" onClick={() => editArticle(article)}>Ubah</button><button className="admin-button danger" onClick={() => deleteItem("articles", article.id)}>Hapus</button></span>
            </div>)}
          </section>
        </> : <>
          <section className="admin-card">
            <h2>{editingId ? "Ubah testimoni" : "Tambah testimoni"}</h2>
            <form onSubmit={testimonialForm.handleSubmit(submitTestimonial)}>
              <div className="admin-grid">
                <label className="admin-field">Nama tampilan
                  <input {...testimonialForm.register("name", { required: true })} placeholder="Nama atau inisial" />
                </label>
                <label className="admin-field">Layanan / keterangan
                  <input {...testimonialForm.register("treatment", { required: true })} placeholder="Pasien terapi • Kesambi" />
                </label>
              </div>
              <label className="admin-field">Testimoni
                <textarea {...testimonialForm.register("content", { required: true })} />
              </label>
              <div className="admin-grid">
                <label className="admin-field">Rating
                  <select {...testimonialForm.register("rating", { valueAsNumber: true })}>
                    {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} bintang</option>)}
                  </select>
                </label>
                <label className="admin-checkbox admin-publish"><input type="checkbox" {...testimonialForm.register("published")} /> Tampilkan di situs</label>
              </div>
              <div className="admin-form-actions">
                <button className="admin-button" disabled={loading}>{loading ? "Menyimpan..." : editingId ? "Simpan perubahan" : "Simpan testimoni"}</button>
                {editingId && <button className="admin-button secondary" type="button" onClick={resetTestimonial}>Batal mengubah</button>}
              </div>
            </form>
          </section>
          <section className="admin-card">
            <h2>Daftar testimoni</h2>
            {testimonials.length === 0 && <p className="admin-empty">Belum ada testimoni. Tambahkan testimoni di atas.</p>}
            {testimonials.map((testimonial) => <div className="admin-record" key={testimonial.id}>
              <span>{testimonial.name}<small>{testimonial.treatment} · {testimonial.published ? "Tampil" : "Disembunyikan"}</small></span>
              <span className="admin-record-actions"><button className="admin-button secondary" onClick={() => editTestimonial(testimonial)}>Ubah</button><button className="admin-button danger" onClick={() => deleteItem("testimonials", testimonial.id)}>Hapus</button></span>
            </div>)}
          </section>
        </>}
      </div>
    </main>
  );
}
