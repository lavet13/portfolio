import { createFileRoute } from "@tanstack/react-router";
import { Fill } from "../components/fill";
import { headFor, person } from "../content/site";
import { about } from "../content/about";
import { resume } from "../content/resume";
import type { ReactNode } from "react";

export const Route = createFileRoute("/")({
  head: () => headFor("/"),
  component: ResumePage,
});

function ResumePage() {
  return (
    <>
      {/* photo, faculty, department, topic and supervisor are in the header on every page */}
      <h1 className="text-[clamp(3.25rem,11vw,8.5rem)] leading-[0.86] font-extrabold tracking-[-0.045em]">
        <span className="block">
          <Fill>{person.firstName}</Fill>
        </span>
        <span className="block">
          <Fill>{person.lastName}</Fill>
        </span>
      </h1>

      <p className="mt-8 max-w-[46ch] text-lg text-muted">
        Магистрант {person.universityShort}, группа <Fill>{person.group}</Fill>.{" "}
        <Fill>{about.intro}</Fill>
      </p>

      {resume.general && (
        <Section title="Общая информация">
          <Rows rows={resume.general.map((row) => [row.label, row.value])} />
        </Section>
      )}

      <Section title="Навыки">
        <Rows rows={resume.skills.map((skill) => [skill.group, skill.items])} />
      </Section>

      <Section title="Владение языками">
        <Rows rows={resume.languages.map((lang) => [lang.name, lang.level])} />
      </Section>

      <Section title="Карьерные планы">
        <p className="max-w-[60ch]">
          <Fill>{resume.careerPlans}</Fill>
        </p>
      </Section>

      <Section title="Контакты">
        <Rows
          rows={resume.contacts.map((contact) => [
            contact.label,
            contact.href ? (
              <a href={contact.href} className="text-stamp hover:underline">
                <Fill>{contact.value}</Fill>
              </a>
            ) : (
              contact.value
            ),
          ])}
        />
      </Section>
    </>
  );
}

/** One résumé section: a heading and its content, spaced like the sections of /bio/. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-16 max-w-3xl">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/**
 * Label/value rows, a ruled line between them like the /bio/ timeline: the label above the
 * value on phones, beside it from sm up. A string value may hold [[placeholders]]; any other
 * node (a link) is shown as is.
 */
function Rows({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl>
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid gap-x-10 gap-y-1 border-t border-rule py-3 sm:grid-cols-[12rem_1fr]"
        >
          <dt className="text-muted">
            <Fill>{label}</Fill>
          </dt>
          <dd>{typeof value === "string" ? <Fill>{value}</Fill> : value}</dd>
        </div>
      ))}
    </dl>
  );
}
