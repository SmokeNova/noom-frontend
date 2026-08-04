"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { REACTIONS, type ApiCommentReaction } from "@/lib/api/client";
import { cn } from "@/lib/utils";

/**
 * The six reactions (§10.3), as pills that show a count and whether it includes
 * you.
 *
 * A fixed set rather than a picker over every emoji, and the reason is not
 * product taste: the same picture arrives with and without a variation selector
 * depending on the platform, and the two are different strings to the composite
 * primary key that makes "one reaction per person per emoji" true.
 */
export function ReactionBar({
  reactions,
  canReact,
  onToggle,
}: {
  reactions: ApiCommentReaction[];
  canReact: boolean;
  onToggle: (emoji: string, on: boolean) => void;
}) {
  const unused = REACTIONS.filter((emoji) => !reactions.some((r) => r.emoji === emoji));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {reactions.map((reaction) => (
        <Button
          key={reaction.emoji}
          variant="outline"
          size="sm"
          disabled={!canReact}
          onClick={() => onToggle(reaction.emoji, !reaction.mine)}
          aria-pressed={reaction.mine}
          aria-label={`${reaction.emoji} ${reaction.count}`}
          className={cn(
            "h-7 gap-1.5 rounded-full px-2.5 text-[12px] font-bold",
            reaction.mine && "border-primary bg-primary-soft text-primary hover:bg-primary-soft",
          )}
        >
          <span aria-hidden>{reaction.emoji}</span>
          {reaction.count}
        </Button>
      ))}

      {canReact && unused.length > 0 && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Add a reaction"
                className="size-7 rounded-full text-muted-foreground"
              >
                <Plus className="size-3.5" />
              </Button>
            }
          />
          <PopoverContent className="flex w-auto gap-1 rounded-full p-1.5">
            {unused.map((emoji) => (
              <Button
                key={emoji}
                variant="ghost"
                size="icon-sm"
                aria-label={`React with ${emoji}`}
                onClick={() => onToggle(emoji, true)}
                className="size-8 rounded-full text-[15px]"
              >
                <span aria-hidden>{emoji}</span>
              </Button>
            ))}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
