import { CalendarCheck, Repeat, Smartphone } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";

const WELCOME_KEY = "orgrow:welcome-done";

interface Step {
  icon: ReactNode;
  title: string;
  text: string;
}

const STEPS: Step[] = [
  {
    icon: <CalendarCheck />,
    title: "Organiza tu día",
    text: "Apunta tareas y actividades. Mi día las ordena por hora y te enseña lo que va quedando.",
  },
  {
    icon: <Repeat />,
    title: "Crea hábitos y objetivos",
    text: "Marca lo que repites cada día, mira tu racha y divide las metas grandes en hitos.",
  },
  {
    icon: <Smartphone />,
    title: "Llévala contigo",
    text: "Instala Orgrow en tu móvil o tu ordenador y activa los avisos para no olvidar nada.",
  },
];

/** Bienvenida de la primera vez: solo aparece si la cuenta está vacía y no se ha visto antes. */
export function WelcomeDialog() {
  const { tasks, activities, habits, isReady } = usePlanner();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const empty = tasks.length === 0 && activities.length === 0 && habits.length === 0;

  useEffect(() => {
    if (!isReady || !empty) return;
    try {
      if (window.localStorage.getItem(WELCOME_KEY) !== "1") setOpen(true);
    } catch {
      /* sin almacenamiento: no se muestra */
    }
  }, [isReady, empty]);

  function finish() {
    setOpen(false);
    try {
      window.localStorage.setItem(WELCOME_KEY, "1");
    } catch {
      /* se volverá a ofrecer */
    }
  }

  const current = STEPS[step] ?? STEPS[0]!;
  const last = step === STEPS.length - 1;

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : finish())}>
      <DialogContent className="sm:max-w-md sm:rounded-3xl">
        <DialogHeader className="items-center text-center sm:text-center">
          <div className="relative mb-2 grid size-20 place-items-center" aria-hidden="true">
            <span className="absolute inset-0 rounded-full bg-primary/10" />
            <span className="absolute inset-2.5 rounded-full bg-primary/15" />
            <span className="relative grid size-12 place-items-center rounded-full bg-primary text-primary-foreground [&_svg]:size-6">
              {current.icon}
            </span>
          </div>
          <DialogTitle className="font-display text-2xl font-extrabold">
            {t(current.title)}
          </DialogTitle>
          <DialogDescription className="text-base">{t(current.text)}</DialogDescription>
        </DialogHeader>

        <div className="flex justify-center gap-1.5" aria-hidden="true">
          {STEPS.map((_, index) => (
            <span
              key={index}
              className={cn(
                "h-1.5 rounded-full transition-all",
                index === step ? "w-6 bg-primary" : "w-1.5 bg-muted",
              )}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={finish}>
            {t("Saltar")}
          </Button>
          <Button className="flex-1" onClick={() => (last ? finish() : setStep(step + 1))}>
            {last ? t("Empezar") : t("Siguiente")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
