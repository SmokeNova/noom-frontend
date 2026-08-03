import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ProductShowcase } from "@/components/marketing/product-showcase";

/**
 * The split-screen both auth routes share: form on the left, product shot on
 * the right, collapsing to the form alone under `lg`.
 *
 * A server component with the interactive form passed in as `children`, so
 * `/login` and `/signup` stay two ordinary routes rather than one page with a
 * mode flag — the URLs are meaningfully different, they are linked to from
 * different places, and each deserves its own title.
 */
export function AuthScreen({
  title,
  subtitle,
  children,
  footer,
}: {
  title: React.ReactNode;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      <div className="flex w-full max-w-[560px] flex-col justify-center gap-8 px-6 py-10 sm:px-11 sm:py-12 lg:mx-auto lg:px-14">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={32} />
          <BrandWordmark className="text-[20px]" />
        </Link>

        <div className="flex flex-col gap-3.5">
          <h1 className="text-[36px] leading-[1.05] font-extrabold tracking-tight text-wrap-pretty sm:text-[42px]">
            {title}
          </h1>
          <p className="max-w-[40ch] text-[16px] leading-[1.6] text-muted-foreground">{subtitle}</p>
        </div>

        <div className="flex w-full max-w-[400px] flex-col gap-5">
          {children}
          <span className="text-center text-[13px] text-muted-foreground">{footer}</span>
        </div>
      </div>

      <div className="hidden items-center justify-center border-l border-border bg-muted/40 p-15 lg:flex">
        <ProductShowcase />
      </div>
    </div>
  );
}
