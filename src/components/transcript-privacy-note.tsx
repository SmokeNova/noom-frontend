import { Info } from "lucide-react";

export function TranscriptPrivacyNote() {
  return (
    <div className="flex items-start gap-2.5 text-[12.5px] leading-[1.6] text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <p className="text-wrap-pretty">
        Transcripts use Google Gemini. Generating one sends the recording&apos;s audio to Google for
        processing. Google may use the audio and transcript to improve its AI models.
      </p>
    </div>
  );
}
