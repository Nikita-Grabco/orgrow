import { CalendarPanel } from "@/components/dashboard/calendar-panel";
import { GreetingHeader } from "@/components/dashboard/greeting-header";
import { NextUpCard } from "@/components/dashboard/next-up-card";
import { TodayHabits } from "@/components/dashboard/today-habits";
import { InstallCard } from "@/components/pwa/install-card";
import { NotificationsCard } from "@/components/pwa/notifications-card";

/**
 * Pantalla de Inicio: saludo, calendario con "Mi día" y, debajo, lo siguiente y los hábitos
 * de hoy en dos columnas del mismo alto. Las tareas de hoy viven en Tareas; las atrasadas
 * salen en "Mi día".
 */
export function DashboardView() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <GreetingHeader />

      <InstallCard />

      <NotificationsCard />

      <CalendarPanel />

      <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-6 lg:grid-cols-5">
        <div className="flex lg:col-span-3 [&>*]:flex-1">
          <NextUpCard />
        </div>
        <div className="flex lg:col-span-2 [&>*]:flex-1">
          <TodayHabits />
        </div>
      </div>
    </div>
  );
}
