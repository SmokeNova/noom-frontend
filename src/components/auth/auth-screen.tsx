import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

/**
 * The focused authentication shell shared by sign-in and sign-up.
 *
 * The page owns the current title and supporting copy. That matters for
 * multi-step auth flows: once an action succeeds, the shell should describe
 * the success state rather than leaving the form's old instructions above it.
 */
export function AuthScreen({
  title,
  subtitle,
  children,
  footer,
  titleClassName,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  titleClassName?: string;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/25 px-6 py-10 sm:px-8 sm:py-12">
      <div className="flex w-full max-w-[420px] flex-col gap-8">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <BrandMark size={32} />
          <BrandWordmark className="text-[20px]" />
        </Link>

        <div className="flex flex-col items-center gap-3 text-center">
          <h1
            className={cn(
              "text-[34px] leading-[1.08] font-extrabold tracking-tight text-wrap-pretty sm:text-[40px]",
              titleClassName,
            )}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="max-w-[38ch] text-[15px] leading-[1.6] text-muted-foreground text-wrap-pretty">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex w-full flex-col gap-5">
          {children}
          {footer && (
            <span className="text-center text-[13px] text-muted-foreground">
              {footer}
            </span>
          )}
        </div>
      </div>
    </main>
  );
}
