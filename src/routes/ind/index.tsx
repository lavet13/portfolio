import { createFileRoute } from "@tanstack/react-router";
import { fullVideoUrl, headFor, pages } from "../../content/site";
import { projects } from "../../content/projects";
import { hobby } from "../../content/hobby";
import { Fill } from "../../components/fill";
import { works } from "../../content/works";
import { libraryEntries } from "../../content/library";
import {
  builtOn,
  measuredRows,
  status,
  type Measurements,
} from "../../lib/measurements";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    /** Set by scripts/measure.ts in the built /ind/ page only */
    __MEASUREMENTS__?: Measurements;
  }
}

export const Route = createFileRoute("/ind/")({
  head: () => headFor("/ind/"),
  component: IndividualPage,
});

function IndividualPage() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight hyphens-auto wrap-break-word sm:text-3xl">
        {pages["/ind/"].label}
      </h1>
      {/* the author's hobby first: it is what the portal's template means by this section */}
      <HobbySection />

      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl font-semibold">Проекты</h2>
        <ul className="mt-6">
          {projects.map((p) => (
            <li
              key={p.name}
              className="grid gap-x-10 gap-y-2 border-t border-rule py-8 sm:grid-cols-[10rem_1fr]"
            >
              <p className="text-sm text-muted">
                <Fill>{p.status}</Fill>
              </p>
              <div>
                <h3 className="text-lg font-semibold tracking-tight">
                  {p.href ? (
                    <a href={p.href} className="no-underline hover:text-stamp">
                      <Fill>{p.name}</Fill>
                    </a>
                  ) : (
                    <Fill>{p.name}</Fill>
                  )}
                </h3>
                <p className="mt-3 max-w-[60ch]">
                  <Fill>{p.what}</Fill>
                </p>
                <p className="mt-3 font-mono text-sm text-muted">
                  <Fill>{p.stack}</Fill>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <SiteMeasurements />
    </>
  );
}

/** The author's hobby and the masters of past years who share it (src/content/hobby.ts). */
function HobbySection() {
  return (
    <section className="mt-10 max-w-3xl">
      <h2 className="text-xl font-semibold">
        <Fill>{hobby.heading}</Fill>
      </h2>
      {hobby.text.map((paragraph) => (
        <p key={paragraph} className="mt-3">
          <Fill>{paragraph}</Fill>
        </p>
      ))}
      <h3 className="mt-8 text-lg font-semibold">
        Магистры ДонНТУ со схожим увлечением
      </h3>
      <ul className="mt-3">
        {hobby.masters.map((m) => (
          <li key={m.href} className="border-t border-rule py-3">
            <a href={m.href} className="text-stamp">
              <Fill>{m.name}</Fill>
            </a>{" "}
            <span className="text-sm text-muted">({m.year})</span>
            <p className="text-sm text-muted">
              <Fill>{m.note}</Fill>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The site measured against the оценочный лист of the masters portal. The numbers come from
 * scripts/measure.ts at build time: on a page opened directly they are already in it
 * (window.__MEASUREMENTS__, and the prerendered cells for readers without JS); after a
 * client-side navigation from another page, the component fetches measurements.json.
 * The dev server has no build, so there the cells stay "—".
 */
function SiteMeasurements() {
  // the lazy initializer runs once; in the prerender there is no window, so null
  const [measurements, setMeasurements] = useState<Measurements | null>(() =>
    typeof window === "undefined" ? null : (window.__MEASUREMENTS__ ?? null),
  );

  useEffect(() => {
    if (measurements) return;
    let cancelled = false; // left the page before the answer came: don't set state
    fetch("./measurements.json")
      .then((r) => (r.ok ? (r.json() as Promise<Measurements>) : null))
      .then((data) => {
        if (!cancelled && data) setMeasurements(data);
      })
      .catch(() => {}); // no file (dev server): keep the dashes
    return () => {
      cancelled = true;
    };
  }, [measurements]);

  // counted from the content itself, so always current
  // the оценочный лист counts translations separately
  const translations = works.filter((w) => w.kind === "translation").length;
  const materials = works.length - translations + libraryEntries.length;

  return (
    <section className="mt-16 max-w-3xl">
      <h2 className="text-xl font-semibold">Параметры сайта</h2>
      <p className="mt-3 text-muted">
        Замеры сборки от{" "}
        <span data-measure="built-on">
          {measurements ? builtOn(measurements) : "—"}
        </span>{" "}
        по оценочному листу портала магистров.
      </p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2 pr-4 font-normal">Параметр</th>
              <th className="py-2 pr-4 font-normal">Значение</th>
              <th className="py-2 pr-4 font-normal">Норма</th>
              <th className="py-2 font-normal">Итог</th>
            </tr>
          </thead>
          <tbody>
            {measuredRows.map((row) => (
              <tr key={row.key} className="border-t border-rule">
                <td className="py-2 pr-4">{row.label}</td>
                <td
                  className="py-2 pr-4 whitespace-nowrap"
                  data-measure={row.key}
                >
                  {measurements ? row.value(measurements) : "—"}
                </td>
                <td className="py-2 pr-4 whitespace-nowrap text-muted">
                  {row.limit}
                </td>
                <td
                  className="py-2 whitespace-nowrap"
                  data-measure={`${row.key}-ok`}
                >
                  {measurements ? status(row.ok(measurements)) : "—"}
                </td>
              </tr>
            ))}
            <tr className="border-t border-rule">
              <td className="py-2 pr-4">
                Материалов в «Научных трудах», без переводов
              </td>
              <td className="py-2 pr-4">{materials}</td>
              <td className="py-2 pr-4 whitespace-nowrap text-muted">от 15</td>
              <td className="py-2 whitespace-nowrap">
                {status(materials >= 15)}
              </td>
            </tr>
            <tr className="border-t border-rule">
              <td className="py-2 pr-4">Переводов статей</td>
              <td className="py-2 pr-4">{translations}</td>
              <td className="py-2 pr-4 whitespace-nowrap text-muted">от 5</td>
              <td className="py-2 whitespace-nowrap">
                {status(translations >= 5)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      {__HAS_VIDEO__ && (
        <p className="mt-4 text-sm text-muted">
          В таблице — копия видео, которая входит в сайт. Видео в полном
          качестве на главной странице загружается из{" "}
          <a href={fullVideoUrl} className="text-stamp hover:underline">
            репозитория на GitHub
          </a>{" "}
          и в объём сайта не входит.
        </p>
      )}
    </section>
  );
}
