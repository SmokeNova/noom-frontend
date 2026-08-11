"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          /*
            `w-[calc(100%-2rem)] max-w-sm`, and not the stock
            `w-full max-w-[calc(100%-2rem)] sm:max-w-sm`.

            Both keep a dialog off the edges of a phone, but only this one lets a
            caller's `max-w-[500px]` take effect: tailwind-merge drops an earlier
            `max-w-*` for a later one, but it cannot drop `sm:max-w-sm` for an
            unprefixed class — different variant, different group — so the
            responsive default went on winning above 640px and every dialog in
            the app was silently 384px wide no matter what it asked for. The
            share sheet's own footer buttons were what overflowed it.
          */
          /*
            `flex flex-col`, not `grid`, and that is the whole of the scrolling
            fix.

            A grid item's `min-height` defaults to `auto`, which means *at least
            as tall as my content* — so an inner `overflow-y-auto` div could
            never shrink below its own content and never had anything to scroll.
            With the popup clipping at `overflow-hidden`, the result was a dialog
            whose bottom was simply cut off and a scroll region that did nothing.
            A flex item has the same default, which is why `DialogBody` carries
            `min-h-0` explicitly: the two together are what make the pair work.

            `max-h` here rather than at each call site, because a dialog that
            overflows the viewport is a bug on a laptop in landscape as much as
            on a phone, and no caller thinks to guard for it. `dvh`, not `vh`,
            so the mobile URL bar collapsing does not push the buttons under it.
          */
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-hidden rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            /*
              `top-3.5 right-3.5`, not the stock `top-2 right-2`. Dialogs in
              this app are `rounded-xl` and several opt up to `rounded-3xl`, and
              at a 24px corner radius an 8px inset puts the round button's edge
              inside the curve — it reads as falling off the corner. This clears
              the largest radius in use and still sits inside the 16px padding
              of a default dialog.
            */
            render={
              <Button
                variant="ghost"
                className="absolute top-3.5 right-3.5"
                size="icon-sm"
              />
            }
          >
            <XIcon
            />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

/**
 * The scrolling region of a dialog. Put everything that can grow inside one.
 *
 * `min-h-0` is the load-bearing class and the reason this exists as a component
 * rather than as a note in a doc: without it a flex (or grid) item refuses to
 * shrink below its content, `overflow-y-auto` has nothing to scroll, and the
 * popup's `overflow-hidden` silently cuts the rest of the dialog off. That is a
 * bug that looks like a styling accident and gets rediscovered every time
 * somebody adds a long dialog.
 *
 * `flex-1` so it takes the space a header or footer outside it does not, and
 * `overscroll-contain` so reaching the end of a scrolled dialog does not start
 * scrolling the page behind it.
 *
 * **`overflow-x-hidden` is not belt and braces — it is the other half of
 * `overflow-y-auto`.** CSS computes `overflow-x: visible` to `auto` the moment
 * the other axis is not `visible`, so asking for vertical scrolling alone
 * silently opts a dialog into *horizontal* scrolling too. That is what put a
 * scrollbar along the bottom of the New recording dialog after the Phase 8
 * scroll fix. What overflowed was measured rather than guessed, and it was not
 * content: 11px of it, from the four 1px `position: fixed`, `margin: -1px`
 * form-participation inputs Base UI renders inside each `Select` and `Switch`.
 * A dialog is a fixed-width column and should never scroll sideways; one that
 * genuinely needs to puts its own `overflow-x-auto` container inside.
 *
 * **`pb-px` is the vertical half of the same problem, and it is not a nudge.**
 * Every `Button` in this app presses in with `active:translate-y-px`, and a
 * transform on the last element in a scroll container extends that container's
 * *scrollable overflow* by exactly the distance it moved. So holding the mouse
 * on a dialog's Save button made `scrollHeight` one pixel taller than
 * `clientHeight`, `overflow-y-auto` did what it was told, and a full-height
 * scrollbar appeared — on a dialog with nothing to scroll — for as long as the
 * press plus the button's `transition-all` lasted. Reproduced at exactly 1px in
 * every dialog at every viewport height. One pixel of bottom padding gives the
 * press somewhere to go inside the padding box, and the scrollbar stops
 * appearing for a reason that was never about content.
 *
 * Where the padding goes is the caller's choice and it is a visible one. Padding
 * on `DialogContent` puts the scrollbar inside the padding, floating in a gap;
 * padding here puts it against the popup's own edge with the content held off
 * it, which is what the share sheet wants and why it sets `p-0` on the content.
 */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain pb-px scrollbar-thin",
        className
      )}
      {...props}
    />
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
