/**
 * Traducciones al inglés. La clave es el texto original en español (tal cual
 * aparece en el código); si falta una clave, la app muestra el español.
 * Los huecos `{nombre}` se rellenan en `t(texto, { nombre })`.
 */
export const EN: Record<string, string> = {
  // Navegación y menú +
  Inicio: "Home",
  Tareas: "Tasks",
  Agenda: "Agenda",
  Productividad: "Productivity",
  Notas: "Notes",
  Principal: "Main",
  Añadir: "Add",
  Ajustes: "Settings",
  "¿Qué quieres añadir?": "What do you want to add?",
  "Elige si es una tarea, una actividad, una fecha importante o un objetivo.":
    "Choose a task, an activity, an important date or a goal.",
  Tarea: "Task",
  Actividad: "Activity",
  "Fecha importante": "Important date",
  Objetivo: "Goal",
  "Algo por hacer, con fecha límite y prioridad": "Something to do, with a deadline and priority",
  "Un evento con hora de inicio y fin, o lugar": "An event with a start and end time, or a place",
  "Cumpleaños o aniversario que se repite cada año":
    "A birthday or anniversary that repeats every year",
  "Una meta a largo plazo dividida en hitos": "A long-term goal split into milestones",

  // Saludo y fechas
  "Buenos días": "Good morning",
  "Buenas tardes": "Good afternoon",
  "Buenas noches": "Good evening",
  Hola: "Hello",
  Hoy: "Today",
  Mañana: "Tomorrow",
  Ayer: "Yesterday",
  "Sin fecha": "No date",
  ahora: "now",
  "en {n} min": "in {n} min",
  "en {h} h": "in {h} h",
  "en {h} h {m} min": "in {h} h {m} min",
  "en 1 día": "in 1 day",
  "en {n} días": "in {n} days",

  // Inicio
  "Cargando tu día…": "Loading your day…",
  "Tareas de hoy": "Today's tasks",
  "Sin tareas para hoy": "No tasks for today",
  "Añade una o disfruta del día.": "Add one or enjoy your day.",
  "Añadir tarea para hoy": "Add a task for today",
  "{completed} de {total} hechas": "{completed} of {total} done",
  "quedan {pending}": "{pending} left",
  "Un día en blanco": "A blank day",
  "¡Día completado!": "Day complete!",
  "Ya casi lo tienes": "Almost there",
  "Vas por buen camino": "You're on track",
  "Buen comienzo": "Good start",
  "Empecemos con calma": "Let's start calmly",
  Atrasadas: "Overdue",
  "Siguiente evento": "Next event",
  "Sin más actividades. Disfruta.": "No more activities. Enjoy.",
  "Hábitos de hoy": "Today's habits",
  Hábitos: "Habits",
  "{done} de {total}": "{done} of {total}",
  "Sin hábitos para hoy": "No habits for today",
  "Crea un hábito y lo marcas desde aquí.": "Create a habit and tick it off from here.",
  Marcar: "Mark",
  Desmarcar: "Unmark",
  "Sumar a": "Add to",
  "Mes anterior": "Previous month",
  "Mes siguiente": "Next month",
  "Ver el día {day}": "View day {day}",
  "Hoy y próximas": "Today and upcoming",
  "Sin actividades hoy ni próximas.": "No activities today or coming up.",
  "Sin actividades este día.": "No activities this day.",
  "Nada por aquí": "Nothing here",

  // Cabeceras de página
  Planificación: "Planning",
  "Tus actividades y tus tareas, por día, semana o mes.":
    "Your activities and tasks, by day, week or month.",
  Cuenta: "Account",
  "Perfil, avisos y tus datos.": "Profile, reminders and your data.",
  Gestión: "Management",
  "Notas e ideas": "Notes and ideas",
  "Lo que tienes en mente para algún día. Conviértelo en tarea cuando llegue el momento.":
    "What you have in mind for someday. Turn it into a task when the time comes.",
  Objetivos: "Goals",
  "Metas a largo plazo, divididas en hitos que se completan con tus tareas y hábitos.":
    "Long-term goals, split into milestones completed by your tasks and habits.",
  "Marca lo que has hecho hoy y mira cómo se va llenando tu calendario.":
    "Tick what you did today and watch your calendar fill up.",

  // Ajustes
  Perfil: "Profile",
  "Cómo te llamamos y en qué zona horaria están tus avisos.":
    "What we call you and the time zone of your reminders.",
  Apariencia: "Appearance",
  "Claro, oscuro o el que use tu dispositivo. Se guarda en este dispositivo.":
    "Light, dark or whatever your device uses. Saved on this device.",
  Tema: "Theme",
  Claro: "Light",
  Oscuro: "Dark",
  Sistema: "System",
  Idioma: "Language",
  "Cambia el idioma de la aplicación. Se guarda en este dispositivo.":
    "Change the language of the app. Saved on this device.",
  Avisos: "Reminders",
  "Recordatorios en este dispositivo. Cada dispositivo se activa por separado.":
    "Reminders on this device. Each device is turned on separately.",
  "Tus datos": "Your data",
  "Descarga una copia de todo (tareas, agenda, hábitos y notas) o restáurala desde un archivo.":
    "Download a copy of everything (tasks, agenda, habits and notes) or restore it from a file.",
  "Zona de peligro": "Danger zone",
  "Borrar la cuenta elimina para siempre tu perfil y todos tus datos del servidor. No se puede deshacer.":
    "Deleting your account permanently removes your profile and all your data from the server. This cannot be undone.",

  // Acceso
  "Acceso a Orgrow": "Sign in to Orgrow",
  Entrar: "Sign in",
  "Crear cuenta": "Create account",
  "Crea tu cuenta para empezar a organizar tu día.":
    "Create your account to start organising your day.",
  "Entra para ver tus tareas y tus notas.": "Sign in to see your tasks and notes.",
  "¿Cómo te llamas?": "What's your name?",
  "Tu nombre, el que verás en la app": "Your name, as you'll see it in the app",
  "tucorreo@ejemplo.com": "youremail@example.com",
  Contraseña: "Password",
  "Al menos 6 caracteres": "At least 6 characters",
  "Tu contraseña": "Your password",
  "Repite la contraseña": "Repeat the password",
  "Escríbela otra vez": "Type it again",
  "Las contraseñas no coinciden.": "The passwords don't match.",
  "Cuenta creada. Revisa tu correo y confirma el enlace para poder entrar.":
    "Account created. Check your email and confirm the link to sign in.",
  "Tus datos solo son visibles para ti.": "Your data is only visible to you.",

  // Dinero
  Dinero: "Money",
  Finanzas: "Finance",
  "Tus ingresos y gastos, y cómo llegas a fin de mes.":
    "Your income and expenses, and how you reach the end of the month.",
  Gasto: "Expense",
  Gastos: "Expenses",
  Ingreso: "Income",
  Ingresos: "Income",
  "Saldo del mes": "Month balance",
  "Este mes": "This month",
  Gastado: "Spent",
  Día: "Day",
  Previsto: "Forecast",
  Real: "Actual",
  "Previsión de fin de mes": "End-of-month forecast",
  "A este ritmo acabarás el mes con {amount}": "At this pace you'll end the month with {amount}",
  "A este ritmo te faltarán {amount} a fin de mes":
    "At this pace you'll be {amount} short at month end",
  "Gastas {avg} al día de media; te queda 1 día.": "You spend {avg} a day on average; 1 day left.",
  "Gastas {avg} al día de media; te quedan {days} días.":
    "You spend {avg} a day on average; {days} days left.",
  "Para llegar bien, procura no pasar de {rec} al día.":
    "To make it, try not to go over {rec} a day.",
  "Es una proyección de tu ritmo actual; no incluye gastos que aún no hayas apuntado ni ingresos futuros.":
    "This projects your current pace; it doesn't include expenses you haven't logged or future income.",
  "Apunta tus gastos de este mes para ver la previsión de fin de mes.":
    "Log this month's expenses to see the end-of-month forecast.",
  "Gasto por categoría": "Spending by category",
  "Gastas lo mismo que el mes anterior.": "You spend the same as last month.",
  "Gastas un {n}% más que el mes anterior.": "You spend {n}% more than last month.",
  "Gastas un {n}% menos que el mes anterior.": "You spend {n}% less than last month.",
  Movimientos: "Transactions",
  "Sin movimientos este mes": "No transactions this month",
  "Apunta tu primer gasto o ingreso con los botones de arriba.":
    "Log your first expense or income with the buttons above.",
  "No se pudo cargar el dinero": "Couldn't load your money data",
  "Si es la primera vez, aplica docs/supabase-money.sql en Supabase y recarga.":
    "If this is your first time, apply docs/supabase-money.sql in Supabase and reload.",
  "Nuevo movimiento": "New transaction",
  "Editar movimiento": "Edit transaction",
  "Apunta un gasto o un ingreso en euros.": "Log an expense or income in euros.",
  "Tipo de movimiento": "Transaction type",
  "Importe en euros": "Amount in euros",
  "Escribe un importe válido, por ejemplo 12,50.": "Enter a valid amount, for example 12.50.",
  Categoría: "Category",
  Fecha: "Date",
  "Nota (opcional)": "Note (optional)",
  Nota: "Note",
  "Supermercado, nómina…": "Groceries, salary…",
  "Confirmar: se borra": "Confirm: delete",
  Eliminar: "Delete",
  "Guardar cambios": "Save changes",
  "Movimiento actualizado": "Transaction updated",
  "Ingreso añadido": "Income added",
  "Gasto añadido": "Expense added",
  "Movimiento eliminado": "Transaction deleted",
  "No se pudo guardar el movimiento": "Couldn't save the transaction",
  "No se pudo eliminar el movimiento": "Couldn't delete the transaction",
  Comida: "Food",
  Transporte: "Transport",
  Vivienda: "Housing",
  Ocio: "Leisure",
  Salud: "Health",
  Compras: "Shopping",
  Suscripciones: "Subscriptions",
  Otros: "Other",
  Nómina: "Salary",
  "Ingreso extra": "Extra income",
};
