import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { breadcrumbNode, faqNode, jsonLdGraph } from "@/seo/structured-data";
import { Breadcrumbs } from "./breadcrumbs";
import { FaqList } from "./faq-list";
import { JsonLd } from "./json-ld";
import { RelatedLinks } from "./related-links";

function jsonLdScripts(container: HTMLElement) {
  return [
    ...container.querySelectorAll('script[type="application/ld+json"]'),
  ].map((script) => JSON.parse(script.textContent ?? "") as unknown);
}

describe("JsonLd", () => {
  test("text that looks like a closing tag stays inside the script", () => {
    const { container } = render(
      <JsonLd nodes={[{ "@type": "Thing", name: "</script><b>x</b>" }]} />,
    );
    expect(container.querySelector("b")).toBeNull();
    expect(jsonLdScripts(container)).toEqual([
      jsonLdGraph([{ "@type": "Thing", name: "</script><b>x</b>" }]),
    ]);
  });

  test("renders nothing without nodes", () => {
    const { container } = render(<JsonLd nodes={[]} />);
    expect(container.innerHTML).toBe("");
  });
});

describe("Breadcrumbs", () => {
  const crumbs = [
    { name: "Inicio", path: "/" },
    { name: "Guía", path: "/guia" },
  ];

  test("links every step but the current page, and publishes the same trail", () => {
    const { container } = render(<Breadcrumbs crumbs={crumbs} />);
    const nav = screen.getByRole("navigation", { name: "Ruta de navegación" });

    expect(
      within(nav).getByRole("link", { name: "Inicio" }).getAttribute("href"),
    ).toBe("/");
    expect(within(nav).queryByRole("link", { name: "Guía" })).toBeNull();
    expect(within(nav).getByText("Guía").getAttribute("aria-current")).toBe(
      "page",
    );
    expect(jsonLdScripts(container)).toEqual([
      jsonLdGraph([breadcrumbNode(crumbs)]),
    ]);
  });
});

describe("FaqList", () => {
  const faqs = [
    { question: "¿Es gratis?", answer: "Sí, sin registro." },
    {
      question: "¿Guarda mis datos?",
      answer: "No: todo se calcula en tu navegador.",
    },
  ];

  test("shows every question and answer in the HTML and publishes the same list", () => {
    const { container } = render(<FaqList faqs={faqs} />);

    const items = container.querySelectorAll("details");
    expect(items).toHaveLength(faqs.length);
    faqs.forEach(({ question, answer }, index) => {
      expect(items[index]?.querySelector("summary")?.textContent).toBe(
        question,
      );
      expect(items[index]?.textContent).toContain(answer);
    });
    expect(jsonLdScripts(container)).toEqual([jsonLdGraph([faqNode(faqs)])]);
  });

  test("an empty list renders nothing", () => {
    const { container } = render(<FaqList faqs={[]} />);
    expect(container.innerHTML).toBe("");
  });
});

describe("RelatedLinks", () => {
  test("lists internal and external links with their descriptions", () => {
    render(
      <RelatedLinks
        links={[
          { href: "/guia", label: "Guía", description: "Cómo se calcula." },
          { href: "https://example.com", label: "Otra herramienta" },
        ]}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Guía" }).getAttribute("href"),
    ).toBe("/guia");
    expect(screen.getByText("Cómo se calcula.")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Otra herramienta" })
        .getAttribute("href"),
    ).toBe("https://example.com");
  });
});
