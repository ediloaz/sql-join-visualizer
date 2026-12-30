import { formatNumber, formatPercent } from "@/lib/format";
import type { Faq } from "@/seo/structured-data";

/** Copy of the percentage calculator page, shared by the visible heading and its structured data. */
export const PERCENTAGE_PAGE = {
  eyebrow: "Gratis, sin registro y en tu navegador",
  title: "Calculadora de porcentajes",
  description:
    "Sacá el porcentaje de un número, averiguá qué porcentaje representa una cantidad o medí cuánto subió o bajó un valor.",
} as const;

const n = (value: number) => formatNumber(value);
const signed = (value: number) =>
  formatPercent(value, { signDisplay: "exceptZero" });

export const PERCENTAGE_FAQS: readonly Faq[] = [
  {
    question: "¿Cómo saco el porcentaje de un número?",
    answer: `Multiplicá el número por el porcentaje y dividí entre 100. Por ejemplo, el ${formatPercent(13)} de ${n(25000)} es ${n(25000)} × 13 ÷ 100 = ${n(3250)}.`,
  },
  {
    question: "¿Cómo sé qué porcentaje es una cantidad de otra?",
    answer: `Dividí la parte entre el total y multiplicá por 100. Por ejemplo, 30 de 120 es 30 ÷ 120 × 100 = ${formatPercent(25)}.`,
  },
  {
    question: "¿Cómo se calcula la variación porcentual?",
    answer: `Restale el valor inicial al final, dividí entre el valor inicial y multiplicá por 100. De 80 a 100 la variación es (100 − 80) ÷ 80 × 100 = ${signed(25)}. Si da negativo, el valor bajó.`,
  },
  {
    question:
      "¿Por qué no se puede calcular con un total o un valor inicial de cero?",
    answer:
      "Porque habría que dividir entre cero, y eso no tiene resultado: ninguna cantidad es un porcentaje de nada. Usá un total o un valor inicial distinto de cero.",
  },
];

/** The formulas, readable without JavaScript. */
export function PercentageInfo() {
  return (
    <>
      <h2>Cómo se calcula</h2>
      <ul>
        <li>
          <strong>Porcentaje de un número:</strong> cantidad × porcentaje ÷ 100.
        </li>
        <li>
          <strong>Qué porcentaje es:</strong> parte ÷ total × 100.
        </li>
        <li>
          <strong>Variación porcentual:</strong> (final − inicial) ÷ |inicial| ×
          100.
        </li>
      </ul>
      <p>
        Todo se calcula en tu navegador: los números no se guardan ni se envían
        a ningún lado. El enlace para compartir lleva el cálculo en la
        dirección, así quien lo abre ve lo mismo que vos.
      </p>
    </>
  );
}
