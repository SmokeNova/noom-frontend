"use client";

import { useOnboardingStore, type OnboardingRole } from "@/lib/stores/onboarding-store";
import { OnboardingNav } from "@/components/onboarding/onboarding-nav";
import { useOnboardingDefaults } from "@/components/onboarding/onboarding-defaults";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLES: OnboardingRole[] = ["Founder", "Designer", "Engineer", "Marketer", "Something else"];

export default function OnboardingProfilePage() {
  const defaults = useOnboardingDefaults();
  const name = useOnboardingStore((s) => s.name);
  const setName = useOnboardingStore((s) => s.setName);
  const role = useOnboardingStore((s) => s.role);
  const setRole = useOnboardingStore((s) => s.setRole);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight sm:text-[27px]">
            First, who are you?
          </h1>
          <span className="text-sm text-muted-foreground">
            This is the name people see on your shared videos.
          </span>
        </div>

        {/*
          `?? defaults.name`: the store holds only what has been typed, so the
          field starts from the name on the account with nothing to seed and no
          frame where it renders empty.
        */}
        <TextField
          label="Full name"
          autoComplete="name"
          placeholder="Maya Kern"
          value={name ?? defaults.name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="flex flex-col gap-2.5">
          <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            What do you do?
          </span>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => {
              const active = role === r;
              return (
                <Button
                  key={r}
                  variant="outline"
                  onClick={() => setRole(r)}
                  className={cn(
                    "h-10 rounded-full px-4.5 text-[13.5px] font-bold",
                    active
                      ? "border-primary bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  {r}
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      <OnboardingNav
        back={<SignOutButton variant="outline" size="lg" />}
        nextHref="/onboarding/workspace"
        nextLabel="Continue"
      />
    </div>
  );
}
