"use client";

import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { meApi } from "@/lib/api/client";
import { initialsOf } from "@/lib/auth/app-user";
import { AVATAR, AvatarError, prepareAvatar } from "@/lib/media/prepare-avatar";
import { reportError } from "@/lib/observability/report-error";
import { messageOf, toastError, toastSuccess } from "@/lib/toast";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";

/**
 * Settings → Account: the display name, the address, and the profile picture.
 *
 * This is the one card on the page whose values live on the server, so it is
 * also the only one that can fail — which is why it has a Save button rather
 * than the immediate-save pattern used by preference controls. A name is a field somebody
 * is *in the middle of typing*; committing every keystroke would write "M",
 * "Ma", "May" and then race the last two.
 */
export function AccountSection({
  email,
  displayName,
  avatarUrl,
}: {
  email: string;
  displayName: string;
  avatarUrl: string | null;
}) {
  const { me: invalidateMe } = useAppDataInvalidation();

  const [name, setName] = useState(displayName);
  const [savedName, setSavedName] = useState(displayName);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [picture, setPicture] = useState(avatarUrl);
  const [pending, setPending] = useState<string | null>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const shown = pending ?? picture;
  const dirty = name.trim() !== savedName.trim();
  const canSave = dirty && name.trim().length > 0 && !saving;

  /**
   * An object URL is a document-lifetime reference to a blob; the browser will
   * not free it because the `<img>` went away. Revoking the *previous* one on
   * every change is what keeps a session of trying five photos from holding all
   * five in memory.
   */
  useEffect(() => {
    return () => {
      if (pending) URL.revokeObjectURL(pending);
    };
  }, [pending]);

  async function saveName() {
    if (!canSave) return;
    setSaving(true);
    try {
      const me = await meApi.updateProfile({ displayName: name.trim() });
      setSavedName(me.profile.displayName ?? me.user.name);
      setSaved(true);
      // The shared /me query updates the persistent app header without a route refresh.
      await invalidateMe();
      toastSuccess("Display name updated.");
    } catch (error) {
      toastError(
        "Couldn’t save your name.",
        messageOf(error, "The change wasn’t saved. Try again in a moment."),
      );
    } finally {
      setSaving(false);
    }
  }

  /**
   * Pick → re-encode here → presigned PUT straight to the bucket → commit.
   *
   * The bytes never touch our API, exactly like a recording: it is asked *may I,
   * and where*, and answers with a URL the browser writes to. The difference is
   * that the blob is ~60 KB rather than ~95 MB, because `prepareAvatar` has
   * already cropped and re-encoded whatever was chosen.
   */
  async function upload(file: File) {
    setBusy("upload");
    let preview: string | null = null;

    try {
      const prepared = await prepareAvatar(file);
      preview = prepared.previewUrl;
      setPending(prepared.previewUrl);

      const { key, url } = await meApi.avatarUploadUrl({
        contentType: prepared.contentType,
        sizeBytes: prepared.blob.size,
      });

      /**
       * `fetch` straight at the bucket, and the two headers are not optional:
       * the length and the type are both *inside* the signature, so a body of a
       * different size — or the same body sent without its content type — is
       * refused with a 403 that says nothing about why.
       */
      const put = await fetch(url, {
        method: "PUT",
        body: prepared.blob,
        headers: { "content-type": prepared.contentType },
      });
      if (!put.ok) throw new Error(`Upload failed with ${put.status}`);

      const me = await meApi.commitAvatar(key);
      setPicture(me.profile.avatarUrl);
      await invalidateMe();
      toastSuccess("Profile picture updated.");
    } catch (error) {
      setPending(null);
      if (preview) URL.revokeObjectURL(preview);
      if (!(error instanceof AvatarError)) {
        reportError(error, { feature: "profile", operation: "upload_avatar" });
      }
      toastError(
        "Couldn’t update your picture.",
        error instanceof AvatarError
          ? error.message
          : messageOf(
              error,
              "The upload didn’t finish. Try again in a moment.",
            ),
      );
    } finally {
      setBusy(null);
      // Or picking the same file twice in a row fires no `change` event.
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function remove() {
    setBusy("remove");
    try {
      const me = await meApi.removeAvatar();
      setPending(null);
      setPicture(me.profile.avatarUrl);
      await invalidateMe();
      toastSuccess("Profile picture removed.");
    } catch (error) {
      toastError(
        "Couldn’t remove your picture.",
        messageOf(error, "The change wasn’t saved. Try again in a moment."),
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-4.5 rounded-3xl border border-border p-5.5">
      <div className="flex flex-col gap-1">
        <span className="text-[17px] font-extrabold tracking-tight">
          Account
        </span>
        <span className="text-[13.5px] text-muted-foreground">
          Manage the name and photo shown on shared recordings.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative size-18 flex-none">
          {shown ? (
            /* eslint-disable-next-line @next/next/no-img-element --
               `next/image` would proxy this through the optimizer, and the URL
               is a short-lived presigned GET on a private bucket: the optimizer
               would cache the *signed* URL's response and re-request it after it
               had expired. A plain <img> asks for exactly what /me just signed. */
            <img
              src={shown}
              alt=""
              width={72}
              height={72}
              className="size-18 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex size-18 items-center justify-center rounded-full border border-border bg-muted text-[22px] font-extrabold tracking-tight">
              {initialsOf(name || email)}
            </div>
          )}
          {busy && (
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70">
              <Spinner size="md" label="Saving your picture" />
            </div>
          )}
        </div>

        <div className="flex min-w-55 flex-1 flex-col gap-2.5">
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="outline"
              className="h-10"
              disabled={busy !== null}
              onClick={() => fileInput.current?.click()}
            >
              <Upload aria-hidden />
              {picture ? "Replace photo" : "Upload photo"}
            </Button>
            {picture && (
              <Button
                variant="ghost"
                className="h-10 text-muted-foreground"
                disabled={busy !== null}
                onClick={() => void remove()}
              >
                Remove
              </Button>
            )}
          </div>
          <span className="text-[12.5px] text-muted-foreground text-wrap-pretty">
            {`JPEG, PNG or WebP. At least ${AVATAR.minSourceSize}×${AVATAR.minSourceSize} px; square photos work best.`}
          </span>
          {/*
            The one native control in the app, and it stays native: a file
            picker cannot be opened from anything else, and it is never rendered
            — the Button above clicks it. `aria-hidden` keeps a control nobody
            can see out of the accessibility tree; the Button carries the label.
          */}
          <input
            ref={fileInput}
            type="file"
            accept={AVATAR.accept}
            hidden
            aria-hidden
            tabIndex={-1}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="display-name">Display name</Label>
          <Input
            id="display-name"
            value={name}
            maxLength={80}
            placeholder="Your name"
            autoComplete="name"
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="account-email">Email</Label>
          {/*
            Disabled, and it will stay that way until there is a domain and a
            transactional mail provider. Changing an address is a verification
            flow — without one, "save" would let anyone rewrite their account to
            somebody else's address. Rendering the field read-only rather than
            hiding it is the honest version: the address is a fact about the
            account and people look for it here.
          */}
          <Input
            id="account-email"
            value={email}
            disabled
            readOnly
            autoComplete="email"
            aria-describedby="account-email-hint"
          />
          <span
            id="account-email-hint"
            className="text-[12px] text-muted-foreground"
          >
            Email changes aren&apos;t available.
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
        <span className="text-[12.5px] text-muted-foreground">
          Your name and photo appear on shared recordings.
        </span>
        <Button
          className="h-10.5 px-6"
          disabled={!canSave}
          onClick={() => void saveName()}
        >
          {saving ? "Saving…" : saved && !dirty ? "Saved" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}
