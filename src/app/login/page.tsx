import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { GoogleIcon } from "@/components/icons/google-icon";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      <div className="flex max-w-[560px] flex-col justify-center gap-8 px-6 py-10 sm:px-11 sm:py-12 lg:mx-auto lg:px-14">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={32} />
          <BrandWordmark className="text-[20px]" />
        </Link>

        <div className="flex flex-col gap-3.5">
          <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-tight text-wrap-pretty sm:text-[48px]">
            Record it once.
            <br />
            Send the link.
          </h1>
          <p className="max-w-[40ch] text-[16px] leading-[1.6] text-muted-foreground">
            Screen recordings with instant transcripts and chapters. No meeting required.
          </p>
        </div>

        <div className="flex max-w-[400px] flex-col gap-3">
          <Button
            size="xl"
            variant="outline"
            className="justify-center gap-3"
            nativeButton={false} render={<Link href="/onboarding/profile" />}
          >
            <GoogleIcon className="size-4.5" />
            Continue with Google
          </Button>
          <span className="mt-1 text-center text-[12.5px] text-muted-foreground">
            Free for 25 videos. No card.
          </span>
        </div>
      </div>

      <div className="hidden items-center justify-center border-l border-border bg-muted/40 p-15 lg:flex">
        <ProductShowcase />
      </div>
    </div>
  );
}
