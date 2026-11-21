import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getSession } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { INSTITUTION_TYPES } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("reg.meta") };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const initialType = INSTITUTION_TYPES.find((x) => x === type) ?? "PHARMACIE";
  const [session, { t }] = await Promise.all([getSession(), getT()]);
  if (session?.profile) redirect("/compte");

  return (
    <AuthShell
      eyebrow={t("reg.eyebrow")}
      title={
        <>
          {t("reg.title")} <em>{t("reg.accent")}</em>
        </>
      }
      lead={t("reg.lead")}
    >
      <RegisterForm initialType={initialType} />
    </AuthShell>
  );
}
