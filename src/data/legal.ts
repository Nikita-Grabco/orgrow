import type { Language } from "@/lib/i18n";

/**
 * Textos legales (privacidad y términos). Son un borrador en lenguaje sencillo, no un texto
 * revisado por un abogado. Cambian poco, así que viven aquí y no en `i18n/en.ts`.
 * El contacto NO se escribe aquí (el repo es público): sale de `VITE_CONTACT_EMAIL`.
 */

export type LegalKind = "privacy" | "terms";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  intro: string;
  sections: LegalSection[];
}

/** Fecha de la última revisión de los textos (YYYY-MM-DD). Súbela al cambiarlos. */
export const LEGAL_UPDATED = "2026-12-29";

const PRIVACY_ES: LegalDocument = {
  title: "Política de privacidad",
  intro:
    "Orgrow es un proyecto personal, gratuito y sin ánimo de lucro. Aquí te cuento con palabras simples qué datos guarda y quién puede verlos.",
  sections: [
    {
      heading: "Quién es el responsable",
      paragraphs: [
        "Orgrow lo gestiona una persona a título particular (el administrador). No hay empresa detrás.",
      ],
    },
    {
      heading: "Qué datos se guardan",
      paragraphs: [
        "Tu correo, tu contraseña (guardada cifrada, nadie puede leerla), el nombre que elijas y tu zona horaria.",
        "Lo que escribes en la app: tareas, actividades, notas, hábitos, objetivos y fechas importantes.",
        "Si activas los avisos, un identificador de tu dispositivo para poder enviarte las notificaciones.",
        "Para que la app funcione sin conexión, una copia de tus datos queda guardada en tu propio dispositivo.",
      ],
    },
    {
      heading: "Para qué se usan",
      paragraphs: [
        "Solo para que la app funcione y te muestre tus datos. No se venden, no se usan para publicidad, no se hacen perfiles y no hay analítica.",
      ],
    },
    {
      heading: "Quién puede verlos",
      paragraphs: [
        "Tus datos están separados de los de las demás personas: nadie con otra cuenta puede ver los tuyos.",
        "Aun así, el administrador, por ser quien gestiona la base de datos, puede acceder técnicamente a ellos. Los datos no están cifrados de extremo a extremo. No los miro salvo para resolver un problema técnico, y te pido que no guardes aquí nada que no quieras que yo pudiera llegar a ver.",
      ],
    },
    {
      heading: "Servicios que intervienen",
      paragraphs: [
        "Supabase guarda la base de datos y gestiona el acceso a tu cuenta. Cloudflare sirve la aplicación y, si está activado, comprueba con un captcha (Turnstile) que quien entra no es un robot.",
        "Si usas el tiempo en el Inicio, la ciudad que elijas se envía a Open-Meteo para obtener el pronóstico. Si prefieres usar tu ubicación, tu navegador te pide permiso y solo se envía una posición aproximada (alrededor de 1 km). Ni la ciudad ni la ubicación se guardan en la base de datos, solo en tu dispositivo, y puedes retirar el permiso cuando quieras en los ajustes del navegador.",
        "Estos proveedores pueden tratar datos en servidores fuera de tu país, con las garantías que ofrecen en sus propias políticas.",
      ],
    },
    {
      heading: "Cookies y almacenamiento",
      paragraphs: [
        "Orgrow solo usa lo imprescindible: mantener tu sesión iniciada, guardar tus preferencias (tema, idioma) y la copia sin conexión. No usa cookies de seguimiento ni de publicidad, por eso no verás un aviso de cookies.",
      ],
    },
    {
      heading: "Tus derechos",
      paragraphs: [
        "Puedes ver y corregir tus datos en la app. En Ajustes puedes descargar una copia de todo (Exportar copia) y eliminar tu cuenta: al hacerlo se borran tu perfil y todo lo que has guardado.",
        "También puedes pedírmelo por correo, y si crees que tus datos no se tratan bien puedes reclamar ante la autoridad de protección de datos de tu país (en España, la AEPD).",
      ],
    },
    {
      heading: "Cuánto tiempo se guardan",
      paragraphs: [
        "Mientras tengas la cuenta. Al eliminarla se borran de la base de datos; el proveedor puede conservar copias técnicas de seguridad durante un tiempo limitado.",
      ],
    },
    {
      heading: "Cambios",
      paragraphs: [
        "Si algo importante cambia, actualizaré esta página y la fecha de revisión, y te avisaré si afecta a lo que has aceptado.",
      ],
    },
  ],
};

const PRIVACY_EN: LegalDocument = {
  title: "Privacy policy",
  intro:
    "Orgrow is a free, non-profit personal project. Here is, in plain words, what data it keeps and who can see it.",
  sections: [
    {
      heading: "Who is responsible",
      paragraphs: [
        "Orgrow is run by one person acting privately (the administrator). There is no company behind it.",
      ],
    },
    {
      heading: "What data is stored",
      paragraphs: [
        "Your email, your password (stored encrypted, nobody can read it), the name you choose and your time zone.",
        "What you write in the app: tasks, activities, notes, habits, goals and important dates.",
        "If you turn on reminders, an identifier of your device so notifications can be sent to it.",
        "So the app works offline, a copy of your data is kept on your own device.",
      ],
    },
    {
      heading: "What it is used for",
      paragraphs: [
        "Only to make the app work and show you your data. It is not sold, not used for advertising, no profiles are built and there is no analytics.",
      ],
    },
    {
      heading: "Who can see it",
      paragraphs: [
        "Your data is separated from everyone else's: nobody with another account can see yours.",
        "Even so, the administrator, as the person who manages the database, can technically access it. The data is not end-to-end encrypted. I do not look at it except to fix a technical problem, and I ask you not to store anything here that you would not want me to be able to see.",
      ],
    },
    {
      heading: "Services involved",
      paragraphs: [
        "Supabase stores the database and manages access to your account. Cloudflare serves the app and, when enabled, checks with a captcha (Turnstile) that the visitor is not a robot.",
        "If you use the weather on Home, the city you choose is sent to Open-Meteo to get the forecast. If you prefer to use your location, your browser asks for permission and only an approximate position (about 1 km) is sent. Neither the city nor the location is stored in the database, only on your device, and you can withdraw the permission at any time in your browser settings.",
        "These providers may process data on servers outside your country, with the safeguards described in their own policies.",
      ],
    },
    {
      heading: "Cookies and storage",
      paragraphs: [
        "Orgrow only uses what is essential: keeping you signed in, saving your preferences (theme, language) and the offline copy. It uses no tracking or advertising cookies, which is why you will not see a cookie banner.",
      ],
    },
    {
      heading: "Your rights",
      paragraphs: [
        "You can see and correct your data in the app. In Settings you can download a copy of everything (Export copy) and delete your account: this erases your profile and everything you saved.",
        "You can also ask me by email, and if you think your data is not handled properly you can complain to the data protection authority of your country.",
      ],
    },
    {
      heading: "How long it is kept",
      paragraphs: [
        "While you have the account. When you delete it, it is removed from the database; the provider may keep technical backup copies for a limited time.",
      ],
    },
    {
      heading: "Changes",
      paragraphs: [
        "If something important changes I will update this page and its review date, and let you know if it affects what you accepted.",
      ],
    },
  ],
};

const TERMS_ES: LegalDocument = {
  title: "Términos de uso",
  intro: "Reglas sencillas para usar Orgrow. Al crear una cuenta, las aceptas.",
  sections: [
    {
      heading: "Qué es Orgrow",
      paragraphs: [
        "Una app personal para organizar tareas, agenda, notas, hábitos y objetivos. Es gratuita y la mantiene una sola persona en su tiempo libre.",
      ],
    },
    {
      heading: "Quién puede usarla",
      paragraphs: [
        "Personas de 14 años o más. Cada cuenta es personal: no compartas tu contraseña.",
      ],
    },
    {
      heading: "Cómo usarla",
      paragraphs: [
        "Úsala para organizar tu vida, sin intentar acceder a datos de otras personas, saturar el servicio ni saltarte sus protecciones.",
        "No es un lugar pensado para guardar información muy delicada (datos de salud, bancarios o contraseñas). Ten en cuenta lo que se explica en la política de privacidad sobre quién puede ver los datos.",
      ],
    },
    {
      heading: "Sin garantías",
      paragraphs: [
        "El servicio se ofrece tal cual. Puede fallar, cambiar o dejar de existir, y no se garantiza que esté siempre disponible. Haz copias con Ajustes → Exportar copia para no depender solo de la app.",
      ],
    },
    {
      heading: "Cierre de cuentas",
      paragraphs: [
        "Puedes borrar tu cuenta cuando quieras desde Ajustes. El administrador puede suspender o eliminar cuentas que incumplan estas reglas o pongan en riesgo el servicio.",
      ],
    },
    {
      heading: "Cambios",
      paragraphs: [
        "Estas reglas pueden cambiar. Si el cambio es importante, se avisará en la app.",
      ],
    },
  ],
};

const TERMS_EN: LegalDocument = {
  title: "Terms of use",
  intro: "Simple rules for using Orgrow. By creating an account you accept them.",
  sections: [
    {
      heading: "What Orgrow is",
      paragraphs: [
        "A personal app to organise tasks, agenda, notes, habits and goals. It is free and maintained by one person in their spare time.",
      ],
    },
    {
      heading: "Who can use it",
      paragraphs: ["People aged 14 or over. Each account is personal: do not share your password."],
    },
    {
      heading: "How to use it",
      paragraphs: [
        "Use it to organise your life, without trying to reach other people's data, overload the service or bypass its protections.",
        "It is not meant for very sensitive information (health, banking or passwords). Keep in mind what the privacy policy says about who can see the data.",
      ],
    },
    {
      heading: "No guarantees",
      paragraphs: [
        "The service is provided as is. It may fail, change or disappear, and it is not guaranteed to be always available. Make copies with Settings → Export copy so you do not rely only on the app.",
      ],
    },
    {
      heading: "Closing accounts",
      paragraphs: [
        "You can delete your account whenever you want from Settings. The administrator may suspend or delete accounts that break these rules or put the service at risk.",
      ],
    },
    {
      heading: "Changes",
      paragraphs: [
        "These rules may change. If the change is important, the app will let you know.",
      ],
    },
  ],
};

export const LEGAL_DOCUMENTS: Record<LegalKind, Record<Language, LegalDocument>> = {
  privacy: { es: PRIVACY_ES, en: PRIVACY_EN },
  terms: { es: TERMS_ES, en: TERMS_EN },
};
