import type { Metadata } from "next";
import { requireOnboardedUser } from "@/lib/auth/dal";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = { title: "Settings" };

/**
 * A Server Component now, because one of the settings is not the browser's.
 *
 * Theme is device-owned through `next-themes`; a round trip to learn whether to
 * paint the page light or dark would cause a visible flash. "Transcribe new
 * recordings" is account-owned: it decides what happens after the next upload,
 * so it is read from `/me` here and written with `PATCH /me/preferences`.
 */
export default async function SettingsPage() {
  const me = await requireOnboardedUser();

  return (
    <SettingsView
      account={{
        email: me.user.email,
        /**
         * `profile.displayName` first, then the sign-up name — the same
         * precedence `toAppUser` uses for the app header, so the field shows the
         * name that is actually on the user's videos rather than one they have
         * already replaced.
         */
        displayName: me.profile.displayName ?? me.user.name,
        avatarUrl: me.profile.avatarUrl,
      }}
      aiEnabled={me.aiEnabled}
      transcriptsEnabled={me.profile.transcriptsEnabled}
      defaultVisibility={me.profile.defaultVisibility}
      transcriptQuota={{ used: me.usage.transcriptCount, total: me.usage.maxTranscripts }}
    />
  );
}
