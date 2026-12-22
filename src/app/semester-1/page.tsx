import { redirect } from "next/navigation";
import { getPortfolioData } from "@/lib/portfolio-data";
import { safeHref } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const FALLBACK_SEMESTER1_URL =
  "https://refleksi-siswa-zc2zpz1.gamma.site/nathaviela";

export default async function Semester1RedirectPage() {
  const data = await getPortfolioData();
  const target = safeHref(data.config.semester1Url);
  redirect(target === "#" ? FALLBACK_SEMESTER1_URL : target);
}
