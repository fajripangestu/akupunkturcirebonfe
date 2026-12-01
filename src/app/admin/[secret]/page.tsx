import type { Metadata } from "next";
import AdminPanel from "@/components/admin-panel";

export const metadata: Metadata = {
  title: "Panel Admin",
  robots: { index: false, follow: false, noarchive: true },
  referrer: "no-referrer",
};
export const instant = false;

export default async function AdminPage({
  params,
}: {
  params: Promise<{ secret: string }>;
}) {
  const { secret } = await params;
  return <AdminPanel secretPath={secret} />;
}
