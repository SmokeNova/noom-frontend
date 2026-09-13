import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type VideoDetailTab = {
  value: string;
  label: string;
  content: ReactNode;
  contentClassName?: string;
};

export function VideoDetailLayout({
  leadingAction,
  actions,
  primary,
  sidebar,
  className,
}: {
  leadingAction?: ReactNode;
  actions?: ReactNode;
  primary: ReactNode;
  sidebar: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[2400px] flex-col gap-5 px-5 py-6 sm:px-7 sm:py-8",
        className,
      )}
    >
      {(leadingAction || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center">{leadingAction}</div>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
            {actions}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5.5 xl:grid-cols-[minmax(55%,1fr)_minmax(340px,520px)]">
        <div className="flex min-w-0 flex-col gap-4">{primary}</div>
        {sidebar}
      </div>
    </div>
  );
}

export function VideoDetailTabs({
  defaultValue,
  tabs,
}: {
  defaultValue: string;
  tabs: VideoDetailTab[];
}) {
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-border bg-background">
      <Tabs
        defaultValue={defaultValue}
        className="flex min-h-0 flex-1 flex-col gap-0"
      >
        <TabsList className="h-auto w-full gap-1.5 rounded-none border-b border-border bg-transparent px-3 py-3">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="h-9 flex-1 rounded-full px-3.5 text-[13px] font-bold hover:bg-primary-soft hover:text-primary data-active:border-transparent data-active:bg-primary-soft data-active:text-primary dark:hover:bg-primary-soft dark:hover:text-primary dark:data-active:border-transparent dark:data-active:bg-primary-soft dark:data-active:text-primary"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => (
          <TabsContent
            key={tab.value}
            value={tab.value}
            className={cn(
              "max-h-[600px] overflow-y-auto p-2.5",
              tab.contentClassName,
            )}
          >
            {tab.content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
