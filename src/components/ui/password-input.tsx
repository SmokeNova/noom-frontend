"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/**
 * A password field with a reveal toggle.
 *
 * There is no Base UI primitive for this — the toggle is not a widget, it is an
 * `<input>` whose `type` flips between `password` and `text` — so it is composed
 * from the two primitives this app already has rather than hand-rolled, which
 * keeps the theme tokens, focus ring and disabled state coming from one place.
 *
 * Reveal state is deliberately local and starts closed on every mount: it is not
 * lifted, not persisted, and not shared between the two fields on a sign-up
 * form. A password that stayed visible across a navigation would be a shoulder-
 * surfing hazard the user never asked for.
 *
 * The toggle stays in the tab order. Skipping it with `tabIndex={-1}` is a
 * common shortcut, and it locks keyboard users out of the one control that
 * exists to help them check what they typed.
 */
export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.ComponentProps<"input">, "type">
>(function PasswordInput({ className, disabled, ...props }, ref) {
  const [revealed, setRevealed] = React.useState(false)
  const Icon = revealed ? EyeOff : Eye

  return (
    <div className="relative flex w-full items-center">
      <Input
        {...props}
        ref={ref}
        disabled={disabled}
        type={revealed ? "text" : "password"}
        // Caller classes first, reserved space last: the trailing padding is not
        // a preference, it is the room the toggle occupies. A caller that set
        // its own `px-*` (as `TextField` does) would otherwise run the text
        // straight under the icon.
        className={cn(className, "pr-11")}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={disabled}
        aria-label={revealed ? "Hide password" : "Show password"}
        aria-pressed={revealed}
        onClick={() => setRevealed((v) => !v)}
        className="absolute right-1.5 text-muted-foreground hover:text-foreground"
      >
        <Icon className="size-4" strokeWidth={2.25} />
      </Button>
    </div>
  )
})
