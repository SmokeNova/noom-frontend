"use client"

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "@/lib/utils"

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      /**
       * The vertical rule is `self-center`, and **the caller supplies its
       * height** — `<Separator orientation="vertical" className="h-5.5" />`.
       *
       * It used to be `self-stretch`, which is wrong for how this app uses it.
       * `align-self: stretch` only takes effect on an item whose cross size is
       * `auto`; every vertical rule here sets an explicit height, because it is
       * meant to sit between two controls rather than span the whole row. Give a
       * stretched item a height and stretch degrades to `flex-start`, pinning
       * the rule to the top of the line — the misalignment visible in the topbar
       * and above the player.
       *
       * No fallback height is set here on purpose. A `data-vertical:h-full`
       * default cannot be overridden by a caller's `h-*`: tailwind-merge treats
       * a variant-prefixed utility as a different key, so both survive and the
       * variant wins on source order, collapsing every rule to zero height
       * against an auto-height parent. Better to require the one class than to
       * ship a default the caller cannot replace.
       */
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-center",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
