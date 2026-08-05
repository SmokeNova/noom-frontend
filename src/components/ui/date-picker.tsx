"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { formatDateLabel, parseLocalDate, toISODate } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * A calendar in a popover, for the places that were reaching for
 * `<input type="date">`.
 *
 * The native control is the one form element the browser refuses to theme: its
 * text, its picker and its calendar icon all come from the platform, so it
 * ignored the app's primary colour, ignored dark mode in some browsers, and
 * looked nothing like the pills and switches beside it. This is the shadcn
 * `Calendar` (react-day-picker) built out of the same `Button` everything else
 * uses, so it follows the theme and the custom primary colour for free.
 *
 * **Values are `yyyy-mm-dd` strings, not `Date`s**, and they are parsed as
 * *local* dates. `new Date("2026-08-05")` is UTC midnight, which is the 4th
 * anywhere west of Greenwich — the sort of bug that shows up as an expiry
 * landing a day early for half the world and never reproduces for the author.
 */
export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  fromDate,
  clearLabel,
  className,
  id,
  "aria-label": ariaLabel,
}: {
  /** `yyyy-mm-dd`, or `""`/null for no date. */
  value: string | null
  onChange: (value: string | null) => void
  placeholder?: string
  disabled?: boolean
  /** Days before this are unselectable. Also `yyyy-mm-dd`. */
  fromDate?: string
  /** When given, the popover offers a way back to no date at all. */
  clearLabel?: string
  className?: string
  id?: string
  "aria-label"?: string
}) {
  const [open, setOpen] = React.useState(false)

  const selected = parseLocalDate(value)
  const from = parseLocalDate(fromDate ?? null)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            size="sm"
            disabled={disabled}
            aria-label={ariaLabel}
            className={cn(
              "h-9 gap-2 px-3.5 text-[13px] font-medium",
              !selected && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <CalendarIcon className="size-3.5 opacity-70" strokeWidth={2.25} />
        {selected ? formatDateLabel(selected) : placeholder}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-2">
        <Calendar
          mode="single"
          autoFocus
          selected={selected ?? undefined}
          defaultMonth={selected ?? undefined}
          disabled={from ? { before: from } : undefined}
          onSelect={(date) => {
            onChange(date ? toISODate(date) : null)
            setOpen(false)
          }}
          className="[--cell-size:--spacing(8)]"
        />
        {clearLabel && value && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-[12.5px] font-bold text-muted-foreground"
            onClick={() => {
              onChange(null)
              setOpen(false)
            }}
          >
            {clearLabel}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}

