"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, Trash2 } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useIsClient } from "@/hooks/use-is-client";
import { accessApi, videosApi, type ApiAccessGrant } from "@/lib/api/client";
import { toISODate } from "@/lib/format";
import { copyText, relativeShareUrl, shareUrlFor, withoutScheme } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { Video, VideoPrivacy } from "@/lib/types";

const PRIVACY_OPTIONS: { id: VideoPrivacy; label: string; hint: string }[] = [
  { id: "private", label: "Only me", hint: "Nobody else can open the link." },
  { id: "link", label: "Anyone with the link", hint: "Unlisted. No sign-in needed." },
  { id: "emails", label: "Specific people", hint: "Only accounts that opened an invite link." },
];

const API_VISIBILITY = { private: "private", link: "link", emails: "restricted" } as const;

/**
 * The share sheet, wired to the API.
 *
 * Two things it does *not* do, both deliberate. It does not send email — there
 * is no domain and so no transactional mail (§7.2.1), which is why "invite"
 * means "mint a link and hand it back for you to send". And it does not resolve
 * an invite against the address typed here: with email verification off, an
 * address proves nothing, so the **token in the link is the credential** and the
 * address is a label on the owner's own list (§9.3, as amended).
 *
 * Changes are saved as they are made rather than behind a Save button, because
 * a share sheet is a set of independent switches and a half-applied batch is a
 * video that is more public than its owner believes. The page is refreshed once
 * on close, so the badge and the library agree with what was just set.
 */
export function ShareDialog({
  video,
  open,
  onOpenChange,
}: {
  video: Video;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const mounted = useIsClient();
  const router = useRouter();

  const [privacy, setPrivacy] = useState<VideoPrivacy>(video.privacy);
  const [allowComments, setAllowComments] = useState(video.allowComments ?? true);
  const [allowDownload, setAllowDownload] = useState(video.allowDownload ?? false);
  const [hasPassword, setHasPassword] = useState(video.hasPassword ?? false);
  const [passwordDraft, setPasswordDraft] = useState("");
  const [expiresAt, setExpiresAt] = useState(video.expiresAt?.slice(0, 10) ?? "");

  const [grants, setGrants] = useState<ApiAccessGrant[]>([]);
  const [emailDraft, setEmailDraft] = useState("");
  const [inviting, setInviting] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [copiedGrantId, setCopiedGrantId] = useState<string | null>(null);

  /**
   * The absolute URL only exists once there is a `window` to read the origin
   * from, so the first render shows the path. That render is never seen: the
   * dialog's content is not mounted until it opens, which is long after
   * hydration.
   */
  const shareUrl = mounted ? shareUrlFor(video.slug) : relativeShareUrl(video.slug);
  const embedSnippet = mounted
    ? `<iframe src="${window.location.origin}/embed/${video.slug}" width="640" height="360" frameborder="0" allowfullscreen></iframe>`
    : "";

  // The access list is only meaningful for a restricted video, and fetching it
  // for a private one would be a round trip to render nothing.
  useEffect(() => {
    if (!open || privacy !== "emails") return;
    accessApi
      .list(video.id)
      .then(setGrants)
      .catch(() => setError("Couldn't load the access list."));
  }, [open, privacy, video.id]);

  async function save(patch: Parameters<typeof videosApi.update>[1]) {
    setSaving(true);
    setError(null);
    try {
      await videosApi.update(video.id, patch);
      setDirty(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save that change.");
      throw e;
    } finally {
      setSaving(false);
    }
  }

  async function changePrivacy(next: VideoPrivacy) {
    const previous = privacy;
    setPrivacy(next);
    // Optimistic, and rolled back on failure — a radio that stays on the option
    // the server rejected is a video whose sharing state the owner now has
    // wrong, which is the one mistake this dialog must not make.
    await save({ visibility: API_VISIBILITY[next] }).catch(() => setPrivacy(previous));
  }

  async function applyPassword() {
    if (!passwordDraft) return;
    await save({ password: passwordDraft }).then(() => {
      setHasPassword(true);
      setPasswordDraft("");
    });
  }

  async function togglePassword(on: boolean) {
    if (on) {
      setHasPassword(true);
      return; // Nothing to save until a password is actually typed.
    }
    setHasPassword(false);
    setPasswordDraft("");
    if (video.hasPassword) await save({ password: null }).catch(() => setHasPassword(true));
  }

  async function invite() {
    const email = emailDraft.trim().toLowerCase();
    if (!email || inviting) return;

    setInviting(true);
    setError(null);
    try {
      const grant = await accessApi.invite(video.id, email);
      // The API is idempotent per address, so re-adding somebody replaces their
      // row rather than showing them twice.
      setGrants((list) => [grant, ...list.filter((g) => g.id !== grant.id)]);
      setEmailDraft("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't create that invite.");
    } finally {
      setInviting(false);
    }
  }

  async function revoke(grantId: string) {
    setGrants((list) => list.filter((g) => g.id !== grantId));
    await accessApi.revoke(video.id, grantId).catch(() => setError("Couldn't revoke that invite."));
  }

  async function copy(text: string, onOk: () => void) {
    const ok = await copyText(text);
    if (ok) onOk();
    else setCopyState("failed");
  }

  function close() {
    onOpenChange(false);
    // One refresh, on close: the privacy badge and the library's filters are
    // server-rendered, and re-rendering them after every toggle would blank the
    // page underneath an open dialog.
    if (dirty) router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      {/*
        `overflow-hidden` on the popup and the scroll on an inner `DialogBody`,
        rather than scrolling the popup itself.

        A rounded box that scrolls draws its scrollbar in the padding box — that
        is, in the corner the `rounded-3xl` has cut away — so the bar appeared
        to float outside the sheet with the rounded edge behind it. Clipping at
        the popup and scrolling one level in puts the bar inside the shape, and
        the padding moves in with it so the content is not pressed against it.

        This is the longest dialog in the app and it is the one that showed the
        `min-h-0` bug: the inner div was there, and until `DialogBody` carried
        that class it clipped instead of scrolling.
      */}
      <DialogContent className="max-w-[500px] gap-0 rounded-3xl p-0">
        <DialogBody className="p-6.5">
        <DialogTitle className="sr-only">Share {video.title}</DialogTitle>
        <div className="flex flex-col gap-1">
          <span className="text-[21px] font-extrabold tracking-tight">Share</span>
          <span className="text-[13px] text-muted-foreground">Who gets to watch this.</span>
        </div>

        <div className="flex flex-col gap-2">
          {PRIVACY_OPTIONS.map((opt) => {
            const active = privacy === opt.id;
            return (
              <Button
                key={opt.id}
                variant="outline"
                disabled={saving}
                onClick={() => void changePrivacy(opt.id)}
                className={cn(
                  "h-auto justify-start gap-3 rounded-[20px] border-2 px-3.5 py-3.5 text-left whitespace-normal",
                  active ? "border-primary bg-primary-soft hover:bg-primary-soft" : "border-border",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 flex-none items-center justify-center rounded-full border-2",
                    active ? "border-primary" : "border-border",
                  )}
                >
                  {active && <span className="size-2.5 rounded-full bg-primary" />}
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14.5px] font-bold">{opt.label}</span>
                  <span className="text-[12.5px] text-muted-foreground">{opt.hint}</span>
                </div>
              </Button>
            );
          })}
        </div>

        {privacy === "emails" && (
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Invite links
              </span>
              <span className="text-wrap-pretty text-[12px] text-muted-foreground">
                Noom can&apos;t send email, so you send the link. Each one works for exactly one
                account — whoever opens it first — and the address is just a label to help you
                remember who it was for.
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {grants.length === 0 && (
                <span className="text-[12px] text-muted-foreground">Nobody yet.</span>
              )}
              {grants.map((grant) => (
                <div
                  key={grant.id}
                  className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2"
                >
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[13px] font-bold">{grant.email}</span>
                    <span className="text-[11.5px] text-muted-foreground">
                      {GRANT_STATE_LABEL[grant.state]}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Copy invite link for ${grant.email}`}
                    onClick={() =>
                      void copy(`${window.location.origin}${grant.invitePath}`, () =>
                        setCopiedGrantId(grant.id),
                      )
                    }
                    className="size-8 rounded-full"
                  >
                    {copiedGrantId === grant.id ? (
                      <Check className="size-3.5 text-primary" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Revoke access for ${grant.email}`}
                    onClick={() => void revoke(grant.id)}
                    className="size-8 rounded-full text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex h-[42px] items-center gap-2 rounded-full border border-border bg-card pr-1.5 pl-3.5">
              <input
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void invite())}
                placeholder="name@company.com"
                type="email"
                aria-label="Email to invite"
                className="flex-1 border-none bg-transparent text-[13.5px] font-medium outline-none placeholder:text-muted-foreground"
              />
              <Button size="sm" className="h-8" onClick={() => void invite()} disabled={inviting}>
                {inviting ? <Spinner size="sm" label="Creating a link" /> : "Create link"}
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="allow-comments" className="text-[13.5px] font-bold">
              Allow comments
            </Label>
            <Switch
              id="allow-comments"
              checked={allowComments}
              onCheckedChange={(next) => {
                setAllowComments(next);
                void save({ allowComments: next }).catch(() => setAllowComments(!next));
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="allow-download" className="text-[13.5px] font-bold">
              Allow download
            </Label>
            <Switch
              id="allow-download"
              checked={allowDownload}
              onCheckedChange={(next) => {
                setAllowDownload(next);
                void save({ allowDownload: next }).catch(() => setAllowDownload(!next));
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="has-password" className="text-[13.5px] font-bold">
              Password protect
            </Label>
            <Switch
              id="has-password"
              checked={hasPassword}
              onCheckedChange={(next) => void togglePassword(next)}
            />
          </div>

          {hasPassword && (
            <div className="flex items-center gap-2">
              <PasswordInput
                value={passwordDraft}
                onChange={(e) => setPasswordDraft(e.target.value)}
                placeholder={video.hasPassword ? "Change the password" : "Set a password"}
                aria-label="Video password"
                className="h-9 flex-1"
              />
              <Button size="sm" className="h-9" onClick={() => void applyPassword()} disabled={!passwordDraft}>
                Set
              </Button>
            </div>
          )}
          {hasPassword && (
            <span className="text-wrap-pretty text-[11.5px] text-muted-foreground">
              Setting or changing it signs out everyone who already typed the old one.
            </span>
          )}

          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="expires-at" className="text-[13.5px] font-bold">
              Link expires
            </Label>
            {/*
              A themed calendar rather than `<input type="date">`, which is the
              one control a browser will not let us style — it ignored the
              custom primary colour and, in some browsers, dark mode too.

              The saved value is still the end of the chosen day in the viewer's
              own timezone: "expires on the 5th" means the link works all of the
              5th, not until midnight as it starts.
            */}
            <DatePicker
              id="expires-at"
              aria-label="Link expiry date"
              value={expiresAt}
              placeholder="Never"
              clearLabel="Never expires"
              fromDate={toISODate(new Date())}
              onChange={(next) => {
                setExpiresAt(next ?? "");
                void save({
                  expiresAt: next ? new Date(`${next}T23:59:59`).toISOString() : null,
                });
              }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex h-12 items-center gap-2.5 rounded-full bg-primary-soft pr-1.5 pl-4.5">
            <span
              className="min-w-0 flex-1 truncate font-mono text-[13px] text-primary"
              title={shareUrl}
            >
              {withoutScheme(shareUrl)}
            </span>
            <Button
              size="sm"
              className="h-9 flex-none"
              onClick={() => void copy(shareUrl, () => setCopyState("copied"))}
            >
              {copyState === "copied" ? "Copied" : copyState === "failed" ? "Failed" : "Copy link"}
            </Button>
          </div>
          {copyState === "failed" && (
            <span className="px-1 text-[11.5px] font-semibold text-destructive">
              Your browser blocked the clipboard — select the link above and copy it manually.
            </span>
          )}
          {/*
            Only offered for a link video: an embed of a private or restricted
            one renders a 404 in the iframe, because a cross-site frame carries
            no cookies (§14.3). Better not to hand out a snippet that cannot work.
          */}
          {privacy === "link" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void copy(embedSnippet, () => setCopyState("copied"))}
              className="h-8 self-start rounded-full px-2.5 text-[12px] font-bold text-muted-foreground"
            >
              Copy embed code
            </Button>
          )}
        </div>

        {error && <span className="text-[12.5px] font-semibold text-destructive">{error}</span>}

        <div className="flex gap-2.5">
          <Button
            variant="outline"
            className="min-w-0 flex-1"
            size="lg"
            nativeButton={false}
            render={<Link href={relativeShareUrl(video.slug)} />}
          >
            Open link
          </Button>
          <Button className="min-w-0 flex-1" size="lg" onClick={close}>
            Done
          </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

const GRANT_STATE_LABEL: Record<ApiAccessGrant["state"], string> = {
  invited: "Invited — link not opened yet",
  has_access: "Has access",
  viewed: "Has access · watched",
};
