import { siteConfig } from "@/config/site";
import type { Faq } from "@/seo/structured-data";
import type { Dictionary, ExplanationCopy, JoinRuleCopy } from "./en";

const NUMBER_WORDS = ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis"];

const numberWord = (count: number) => NUMBER_WORDS[count] ?? String(count);

function times(count: number) {
  if (count === 1) return "una vez";
  return `${numberWord(count)} veces`;
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

// Spanish needs no pronouns here: the sentences name the customer, so they work for anyone.
const rules = {
  "matches-only": ({ keyword, rows }) =>
    `${keyword} devuelve solo los pares donde c.id = o.customer_id: ${plural(rows, "fila", "filas")}. Los clientes y los pedidos sin coincidencia quedan afuera.`,
  "keeps-unmatched-customers": ({ keyword, rows }) =>
    `${keyword} devuelve cada coincidencia y conserva a cada cliente que no tiene ninguna, con order_id = NULL: ${plural(rows, "fila", "filas")}.`,
} satisfies JoinRuleCopy;

const explanations = {
  join: ({ keyword, rule, rows }) => rules[rule]({ keyword, rows }),
  "customer-repeated": ({ customer, count }) =>
    `${customer} aparece ${times(count)} porque tiene ${numberWord(count)} pedidos que coinciden. SQL devuelve una fila por cada coincidencia.`,
  "customer-single": ({ customer, orderId }) =>
    `${customer} aparece una vez porque tiene un solo pedido que coincide: el ${orderId}.`,
  "customer-unmatched-kept": ({ customer, keyword }) =>
    `${customer} no tiene pedidos, así que ${keyword} conserva a ${customer} y llena order_id con NULL.`,
  "customer-unmatched-dropped": ({ customer, keyword }) =>
    `${customer} no tiene pedidos, así que ${keyword} deja a ${customer} fuera del resultado. Con LEFT JOIN quedaría, con order_id = NULL.`,
  "order-matched": ({ orderId, customerId, customer }) =>
    `El pedido ${orderId} tiene customer_id ${customerId}, que es igual al id de ${customer}, así que el JOIN lo empareja con ${customer}.`,
  "order-null-customer": ({ orderId }) =>
    `El pedido ${orderId} no tiene cliente: customer_id es NULL, y NULL nunca es igual a nada, así que no coincide con ninguna fila.`,
  "order-missing-customer": ({ orderId, customerId }) =>
    `El pedido ${orderId} tiene customer_id ${customerId}, pero ningún cliente tiene ese id, así que no coincide con ninguna fila.`,
  "row-match": ({ customer, customerId, orderId }) =>
    `Esta fila existe porque el c.id de ${customer} (${customerId}) es igual al o.customer_id del pedido ${orderId}. Cada coincidencia se vuelve una fila.`,
} satisfies ExplanationCopy;

const shareQuestions = {
  join: ({ keyword, rows }) =>
    `¿Podés explicar por qué este ${keyword} devuelve ${plural(rows, "fila", "filas")}?`,
  "customer-repeated": ({ customer, count }) =>
    `¿Podés explicar por qué ${customer} aparece ${times(count)} en este JOIN de SQL?`,
  "customer-single": ({ customer }) =>
    `¿Podés explicar por qué ${customer} aparece una sola vez en este JOIN de SQL?`,
  "customer-unmatched-kept": ({ customer, keyword }) =>
    `¿Podés explicar por qué ${customer} aparece con order_id NULL en este ${keyword}?`,
  "customer-unmatched-dropped": ({ customer, keyword }) =>
    `¿Podés explicar por qué ${customer} no aparece en este ${keyword}?`,
  "order-matched": ({ orderId, customer }) =>
    `¿Podés explicar por qué el pedido ${orderId} se empareja con ${customer} en este JOIN de SQL?`,
  "order-null-customer": ({ orderId }) =>
    `¿Podés explicar por qué el pedido ${orderId} no aparece en este JOIN de SQL?`,
  "order-missing-customer": ({ orderId }) =>
    `¿Podés explicar por qué el pedido ${orderId} no aparece en este JOIN de SQL?`,
  "row-match": ({ customer, orderId }) =>
    `¿Podés explicar por qué este JOIN de SQL devuelve la fila ${customer} · ${orderId}?`,
} satisfies ExplanationCopy;

const faqs: readonly Faq[] = [
  {
    question: "¿Qué es un JOIN en SQL?",
    answer:
      "Un JOIN combina las filas de dos tablas con una condición. Acá customers y orders se unen con ON c.id = o.customer_id: cada pedido se empareja con el cliente cuyo id es igual a su customer_id, así que el pedido 101 (customer_id 1) queda junto a Ana, que tiene id 1.",
  },
  {
    question: "¿Cómo funciona INNER JOIN?",
    answer:
      "INNER JOIN deja solo los pares que cumplen la condición. En este ejemplo devuelve 3 filas (Ana · 101, Ana · 102 y Sofía · 103) y deja afuera a Luis, que no tiene pedidos, y al pedido 104, que no tiene cliente.",
  },
  {
    question: "¿Cómo funciona LEFT JOIN?",
    answer:
      "LEFT JOIN devuelve todas las filas de la tabla de la izquierda, customers, coincidan o no. Da las mismas 3 coincidencias más Luis · NULL: como no tiene pedidos, order_id se llena con NULL, y en total son 4 filas. El pedido 104 sigue sin aparecer, porque orders es la tabla de la derecha.",
  },
  {
    question: "¿Por qué mi JOIN devuelve filas duplicadas?",
    answer:
      "No son duplicados: SQL devuelve una fila por cada coincidencia. Ana tiene dos pedidos, 101 y 102, por eso aparece dos veces. Si movés el pedido 102 a Luis, Ana aparece una sola vez y el total sigue en 3 filas. Usá DISTINCT o una agregación solo si de verdad querés una fila por cliente.",
  },
  {
    question: "¿Qué pasa con los valores NULL?",
    answer:
      "NULL significa sin valor, y comparar cualquier cosa con NULL nunca da verdadero: da UNKNOWN. El pedido 104 tiene customer_id NULL, así que c.id = NULL no coincide con ningún cliente y el pedido no aparece ni en INNER JOIN ni en LEFT JOIN. En LEFT JOIN, NULL también llena el order_id de Luis, que no tiene coincidencia.",
  },
];

/** Every text of the Spanish page (`/es`): neutral Spanish with the voseo of Costa Rica. */
export const es: Dictionary = {
  meta: {
    siteName: "Visualizador SQL JOIN",
    title: "Visualizador SQL JOIN | INNER JOIN vs LEFT JOIN",
    description:
      "Entendé los JOIN de SQL viendo cómo se conectan las filas. Diferencia entre INNER JOIN y LEFT JOIN, filas duplicadas y NULL, con ejemplos para compartir.",
    tagline: "Entendé los JOIN de SQL viendo cómo se conectan las filas.",
  },
  chrome: {
    skipToContent: "Saltar al contenido",
    language: {
      legend: "Idioma",
      names: { en: "English", es: "Español" },
    },
    // The only configured link is the portfolio.
    footerLinks: siteConfig.footerLinks.map((link) => ({
      ...link,
      label: "Más proyectos",
    })),
    theme: {
      legend: "Tema",
      light: "Claro",
      dark: "Oscuro",
      system: "Sistema",
    },
    footer: {
      nav: "Pie de página",
      madeBy: "Hecho por",
      sourceCode: "Código en GitHub",
    },
  },
  page: {
    title: "Visualizador SQL JOIN",
    lead: "Entendé los JOIN de SQL viendo cómo se conectan las filas.",
  },
  controls: {
    joinKind: "Tipo de JOIN",
    joinKinds: {
      inner: { label: "INNER JOIN", hint: "Solo coincidencias" },
      left: { label: "LEFT JOIN", hint: "Todos los clientes" },
    },
    move102: "Mover el pedido 102 a Luis",
    move102Hint: "En el ejemplo es de Ana.",
    reset: "Restablecer ejemplo",
  },
  tables: {
    customers: "Clientes",
    orders: "Pedidos",
    result: "Resultado",
    customersSql: "customers c",
    ordersSql: "orders o",
    columns: {
      id: "id",
      name: "name",
      customerId: "customer_id",
      orderId: "order_id",
    },
    selectCustomer: (id: number, name: string) => `Cliente ${id}, ${name}`,
    selectOrder: (id: number) => `Pedido ${id}`,
    selectRow: (customer: string, orderId: number | null) =>
      `Fila del resultado ${customer}, pedido ${orderId ?? "NULL"}`,
    null: "NULL",
  },
  metrics: {
    label: "Métricas del resultado",
    rowsReturned: "Filas devueltas",
    matchedCustomers: "Clientes con coincidencia",
    unmatchedCustomers: "Clientes sin coincidencia",
  },
  sql: {
    title: "SQL",
    copy: "Copiar SQL",
    copied: "SQL copiado al portapapeles.",
    copyFailed: "No se pudo copiar. Seleccioná la consulta y copiala a mano.",
  },
  explanation: {
    title: "Por qué este resultado",
    hint: "Seleccioná un cliente, un pedido o una fila del resultado para seguirlo.",
    clear: "Quitar selección",
    escapeKey: "Esc",
    escape: "la quita",
    condition: "ON",
    conditionSql: "c.id = o.customer_id",
    conditionNull: "c.id = NULL",
    conditionTrue: "TRUE",
    conditionUnknown: "UNKNOWN",
    legend: {
      title: "Leyenda",
      match: "Las filas que coinciden comparten color",
      noMatch: "Sin coincidencia",
      nullMark: "NULL",
      null: "Sin valor",
    },
    kinds: explanations,
  },
  share: {
    title: "Compartí este ejemplo",
    intro: "Probá este ejemplo interactivo:",
    whatsapp: "WhatsApp",
    copyLink: "Copiar enlace",
    copied: "Enlace copiado. Pegalo donde querás compartirlo.",
    copyFailed:
      "No se pudo copiar el enlace. Copiá la dirección desde el navegador.",
    share: "Compartir",
    questions: shareQuestions,
  },
  faq: {
    title: "Los JOIN de SQL, explicados con este ejemplo",
    lead: "Cinco preguntas, cada una respondida con las tablas de arriba.",
    items: faqs,
  },
  notFound: {
    title: "Página no encontrada",
    lead: "Esta dirección no existe. El visualizador está a un clic.",
    back: "Abrir el Visualizador SQL JOIN",
  },
};
