import { Inbox } from "lucide-react";
import { NewRecordingButton } from "@/components/app-shell/new-recording-button";

export function EmptyState({
  title = "No recordings here",
  description = "Nothing matches yet. Try a different search or filter.",
  showRecordAction = false,
}: {
  title?: string;
  description?: string;
  showRecordAction?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Inbox className="size-5" strokeWidth={2} />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[16px] font-bold">{title}</span>
        <span className="max-w-sm text-[13.5px] text-muted-foreground">{description}</span>
      </div>
      {showRecordAction && <NewRecordingButton size="sm" className="mt-1" />}
    </div>
  );
}
