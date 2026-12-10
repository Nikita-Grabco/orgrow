import { CalendarPanel } from "@/components/dashboard/calendar-panel";
import { GreetingHeader } from "@/components/dashboard/greeting-header";
import { NextUpCard } from "@/components/dashboard/next-up-card";
import { TodayHabits } from "@/components/dashboard/today-habits";
import { WelcomeDialog } from "@/components/dashboard/welcome-dialog";
import { InstallCard } from "@/components/pwa/install-card";
import { NotificationsCard } from "@/components/pwa/notifications-card";

/**
 * Pantalla de Inicio ("centro de mando"): saludo arriba; a la izquierda "Mi día" en grande y
 * a la derecha el calendario compacto, lo siguiente y los hábitos de hoy. En móvil todo se
 * apila en ese orden. Las tareas de hoy viven en Tareas; las atrasadas salen en "Mi día".
 */
export function DashboardView() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <WelcomeDialog />

      <GreetingHeader />

      <InstallCard />

      <NotificationsCard />

      <CalendarPanel
        side={
          <>
            <NextUpCard />
            <TodayHabits />
          </>
        }
      />
    </div>
  );
}
