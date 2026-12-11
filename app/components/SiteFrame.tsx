"use client";

import { usePathname } from "next/navigation";
import { BottomNav, SideNav } from "./Nav";
import { PwaSupport } from "./PwaSupport";
import type { SocialLink } from "@/lib/content";

/** The primer gets a quiet, full-page frame; other pages keep their navigation. */
export function SiteFrame({ children, announcement, socialLinks }: { children: React.ReactNode; announcement: React.ReactNode; socialLinks: SocialLink[] }) {
  const pathname = usePathname();
  const focused = pathname === "/start-here" || pathname.startsWith("/start-here/");
  return (
    <>
      <div className="md:flex">
        {!focused && <SideNav socialLinks={socialLinks} />}
        <div className="min-w-0 flex-1">
          {!focused && announcement}
          <div id="content" tabIndex={-1} className={focused ? "min-h-svh outline-none" : "mx-auto min-h-screen max-w-md outline-none pb-[calc(80px+env(safe-area-inset-bottom))] md:max-w-3xl md:px-4 md:pb-12 lg:max-w-6xl lg:px-8"}>
            {children}
          </div>
        </div>
      </div>
      {!focused && <><BottomNav socialLinks={socialLinks} /><PwaSupport /></>}
    </>
  );
}
