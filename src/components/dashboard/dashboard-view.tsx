import { CalendarPanel } from "@/components/dashboard/calendar-panel";
import { GreetingHeader } from "@/components/dashboard/greeting-header";
import { NextUpCard } from "@/components/dashboard/next-up-card";
import { TodayHabits } from "@/components/dashboard/today-habits";
import { WelcomeDialog } from "@/components/dashboard/welcome-dialog";
import { InstallCard } from "@/components/pwa/install-card";
import { NotificationsCard } from "@/components/pwa/notifications-card";

/**
 * Pantalla de Inicio: arriba, el bloque del día (fecha, saludo y tira horaria) y lo siguiente;
 * debajo, "Mi día" junto al calendario y los hábitos. En móvil todo se apila en ese orden.
 */
export function DashboardView() {
  return (
    <div className="space-y-4">
      <WelcomeDialog />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <GreetingHeader />
        </div>
        <div className="min-w-0 lg:col-span-4">
          <NextUpCard />
        </div>
      </div>

      <InstallCard />

      <NotificationsCard />

      <CalendarPanel side={<TodayHabits />} />
    </div>
  );
}
