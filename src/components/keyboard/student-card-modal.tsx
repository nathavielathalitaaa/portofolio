"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Lock, ShieldCheck, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { safeMediaUrl } from "@/lib/sanitize";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface StudentCardData {
  nama: string;
  nis: string;
  kelas: string;
  sekolah: string;
  email: string;
  whatsapp: string;
  github: string;
  linkedin: string;
  fotoPath: string;
}

interface StudentCardModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StudentCardModal({
  open,
  onOpenChange,
}: StudentCardModalProps) {
  const t = useTranslations("StudentCard");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [card, setCard] = useState<StudentCardData | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSeconds]);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setPin("");
      setErrorMsg(null);
      setCopiedKey(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || lockSeconds > 0 || pin.length !== 6) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/student-card/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        const retryAfter =
          typeof data.retryAfterSeconds === "number"
            ? data.retryAfterSeconds
            : 60;
        setLockSeconds(retryAfter);
        setErrorMsg(null);
        setPin("");
        return;
      }

      if (res.status === 401) {
        const remaining =
          typeof data.attemptsRemaining === "number"
            ? data.attemptsRemaining
            : 0;
        setErrorMsg(`${t("invalidPin")} ${t("attemptsLeft", { count: remaining })}`);
        setPin("");
        return;
      }

      if (!res.ok || !data.card) {
        setErrorMsg(t("invalidPin"));
        return;
      }

      setCard(data.card as StudentCardData);
      setPin("");
    } catch {
      setErrorMsg(t("invalidPin"));
    } finally {
      setLoading(false);
    }
  };

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCopyAll = async () => {
    if (!card) return;
    const summary = [
      `${t("nama")}: ${card.nama}`,
      `${t("nis")}: ${card.nis}`,
      `${t("kelas")}: ${card.kelas}`,
      `${t("sekolah")}: ${card.sekolah}`,
      `${t("email")}: ${card.email}`,
      `${t("whatsapp")}: ${card.whatsapp}`,
      `${t("github")}: ${card.github}`,
      `${t("linkedin")}: ${card.linkedin}`,
    ].join("\n");
    await copyValue("all", summary);
  };

  const fields = card
    ? [
        { key: "nama", label: t("nama"), value: card.nama },
        { key: "nis", label: t("nis"), value: card.nis },
        { key: "kelas", label: t("kelas"), value: card.kelas },
        { key: "sekolah", label: t("sekolah"), value: card.sekolah },
        { key: "email", label: t("email"), value: card.email },
        { key: "whatsapp", label: t("whatsapp"), value: card.whatsapp },
        { key: "github", label: t("github"), value: card.github },
        { key: "linkedin", label: t("linkedin"), value: card.linkedin },
      ].filter((f) => Boolean(f.value))
    : [];

  const photoSrc = card ? safeMediaUrl(card.fotoPath) || "/assets/profile.png" : "";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg z-[1200] bg-background/95 backdrop-blur-xl border-border">
        <DialogHeader>
          <div className="flex items-center gap-2">
            {card ? (
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
            ) : (
              <Lock className="h-5 w-5 text-sky-400" />
            )}
            <DialogTitle className="font-display text-lg">
              {t("title")}
            </DialogTitle>
          </div>
          <DialogDescription>
            {card ? t("competitionTitle") : t("subtitle")}
          </DialogDescription>
        </DialogHeader>

        {!card ? (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <label
                htmlFor="student-card-pin"
                className="text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                {t("pinLabel")}
              </label>
              <input
                id="student-card-pin"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                pattern="\d{6}"
                value={pin}
                disabled={loading || lockSeconds > 0}
                placeholder={t("pinPlaceholder")}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setPin(digits);
                  setErrorMsg(null);
                }}
                className="w-full rounded-lg border border-border bg-secondary/40 px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              />
            </div>

            {lockSeconds > 0 && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-500">
                {t("lockedOut", { seconds: lockSeconds })}
              </p>
            )}

            {errorMsg && lockSeconds === 0 && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                {t("close")}
              </Button>
              <Button
                type="submit"
                disabled={loading || lockSeconds > 0 || pin.length !== 6}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("verifying")}
                  </>
                ) : (
                  t("unlock")
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4 rounded-xl border border-border bg-secondary/30 p-4">
              {photoSrc && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={photoSrc}
                  alt={card.nama}
                  className="h-16 w-16 rounded-full object-cover border border-border shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-display font-semibold text-base truncate">
                    {card.nama}
                  </p>
                  <Badge
                    variant="outline"
                    className="border-emerald-500/40 bg-emerald-500/10 text-emerald-500 text-[10px]"
                  >
                    {t("verifiedBadge")}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {card.kelas} • {card.sekolah}
                </p>
                <p className="text-xs font-mono text-muted-foreground mt-0.5">
                  {t("nis")}: {card.nis}
                </p>
              </div>
            </div>

            <div className="max-h-[42vh] space-y-2 overflow-y-auto pr-1">
              {fields.map((field) => (
                <div
                  key={field.key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-card/60 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {field.label}
                    </p>
                    <p className="text-xs sm:text-sm font-medium truncate">
                      {field.value}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => copyValue(field.key, field.value)}
                    className="shrink-0 h-8 px-2 text-xs gap-1"
                  >
                    {copiedKey === field.key ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{t("copied")}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t("copy")}</span>
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-border">
              <Button
                type="button"
                variant="secondary"
                onClick={handleCopyAll}
                className="gap-1.5"
              >
                {copiedKey === "all" ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-500" />
                    <span>{t("copiedAll")}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>{t("copyAll")}</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                {t("close")}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
