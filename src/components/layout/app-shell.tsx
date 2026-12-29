import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { ActivityDialog } from "@/components/activities/activity-dialog";
import { ConfirmDeleteHost } from "@/components/common/confirm-delete";
import { GoalDialog } from "@/components/goals/goal-dialog";
import { DayMarkDialog } from "@/components/day-marks/day-mark-dialog";
import { SpecialDateDialog } from "@/components/special-dates/special-date-dialog";
import { HabitDialog } from "@/components/habits/habit-dialog";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { Brand } from "./brand";
import { ConnectionBanner } from "./connection-banner";
import { MobileNav } from "./mobile-nav";
import { TopNav } from "./top-nav";
import { UserAvatar } from "./user-avatar";
import { t } from "@/lib/i18n";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />

      <div>
        <ConnectionBanner />
        <header className="flex items-center justify-between px-4 pt-[calc(1rem+env(safe-area-inset-top))] md:hidden">
          <Brand />
          <div className="flex items-center gap-0.5">
            <Link
              to="/ajustes"
              aria-label={t("Ajustes")}
              title={t("Ajustes")}
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <UserAvatar />
            </Link>
            <SignOutButton />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[84rem] px-4 pb-32 pt-5 sm:px-8 md:pb-16 md:pt-4">
          {children}
        </main>
      </div>

      <MobileNav />
      <TaskDialog />
      <ActivityDialog />
      <SpecialDateDialog />
      <DayMarkDialog />
      <GoalDialog />
      <HabitDialog />
      <ConfirmDeleteHost />
    </div>
  );
}
