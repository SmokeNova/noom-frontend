"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      /*
        Sized in whole pixels with a real gutter, replacing the stock
        `h-[18.4px] w-[32px]` with a `size-4` thumb.

        Two problems with those numbers, and they compound. A 16px thumb in an
        18.4px track leaves 1.2px top and bottom — under a fractional device
        pixel ratio the browser rounds those two gaps independently, so the
        thumb lands a hair high or low and reads as misaligned rather than as
        anti-aliased. And the whole control was smaller than every other
        control in the app: 32px wide against a 40px button.

        Now: a 24px track with a 20px thumb and `p-px` doing the insetting.
        With `border-box` sizing the 1px transparent border counts too, so the
        gutter is 2px on every side — 24 = 1 + 1 + 20 + 1 + 1 — and it is the
        box model centring the thumb rather than a height difference and a
        translate that have to agree. Travel is the same arithmetic across:
        44 − 2 borders − 2 padding − 20 thumb = 20px, hence `translate-x-5`.
      */
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent p-px transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-6 data-[size=default]:w-11 data-[size=sm]:h-5 data-[size=sm]:w-9 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-background shadow-sm ring-0 transition-transform group-data-[size=default]/switch:size-5 group-data-[size=sm]/switch:size-4 group-data-[size=default]/switch:data-checked:translate-x-5 group-data-[size=sm]/switch:data-checked:translate-x-4 dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
