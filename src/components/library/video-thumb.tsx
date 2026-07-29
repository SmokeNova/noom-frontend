import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

export function VideoThumb({
  code,
  className,
  showPlay = false,
}: {
  code: string;
  className?: string;
  showPlay?: boolean;
}) {
  return (
    <div
      className={cn(
        "bg-scan relative flex items-center justify-center overflow-hidden bg-muted",
        className
      )}
    >
      <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
        {code}
      </span>
      {showPlay && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/10">
          <div className="flex size-11 items-center justify-center rounded-full bg-white/90 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            <Play className="ml-0.5 size-4.5 fill-current text-black" />
          </div>
        </div>
      )}
    </div>
  );
}
