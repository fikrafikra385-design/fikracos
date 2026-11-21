import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getSession, homeFor } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("login.meta") };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; confirmed?: string; error?: string; registered?: string }>;
}) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") && !params.next.startsWith("//") ? params.next : null;
  const [session, { t }] = await Promise.all([getSession(), getT()]);
  if (session && (session.profile || session.isAdmin)) redirect(next ?? homeFor(session));

  let notice: { tone: "ok" | "error"; text: string } | null = null;
  if (params.confirmed) notice = { tone: "ok", text: t("login.noticeConfirmed") };
  if (params.registered) notice = { tone: "ok", text: t("login.noticeRegistered") };
  if (params.error === "lien") notice = { tone: "error", text: t("login.noticeLink") };

  return (
    <AuthShell
      eyebrow={t("login.eyebrow")}
      title={
        <>
          {t("login.title")} <em>{t("login.accent")}</em>
        </>
      }
      lead={t("login.lead")}
    >
      <LoginForm next={next} notice={notice} />
    </AuthShell>
  );
}
