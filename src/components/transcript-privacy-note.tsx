import { Info } from "lucide-react";

export function TranscriptPrivacyNote() {
  return (
    <div className="flex items-start gap-2.5 text-[12.5px] leading-[1.6] text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <p className="text-wrap-pretty">
        Generating a transcript sends the recording&apos;s audio to third-party AI providers, which
        also process the transcript. They may store this data and use it to train their AI models.
      </p>
    </div>
  );
}
