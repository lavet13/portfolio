import { createFileRoute } from "@tanstack/react-router";
import { Fill } from "../components/fill";
import { fullName, fullVideoUrl, headFor, person } from "../content/site";
import { about } from "../content/about";
import { biography } from "../content/biography";
import { education } from "../content/education";
import { experience } from "../content/experience";
import { resume } from "../content/resume";
import type { ReactNode } from "react";

export const Route = createFileRoute("/")({
  head: () => headFor("/"),
  component: ResumePage,
});

function ResumePage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Резюме</h1>

      <Section title="Краткое резюме">
        <p>
          <Fill>{fullName}</Fill>, магистрант {person.universityShort}, группа{" "}
          <Fill>{person.group}</Fill>. <Fill>{about.intro}</Fill>
        </p>
      </Section>

      {resume.general && (
        <Section title="Общая информация">
          <Rows rows={resume.general.map((row) => [row.label, row.value])} />
        </Section>
      )}

      <Section title="Образование">
        <Timeline items={education} />
      </Section>

      <Section title="Профессиональные навыки">
        <Rows rows={resume.skills.map((skill) => [skill.group, skill.items])} />
      </Section>

      <Section title="Опыт работы">
        <Timeline items={experience} />
      </Section>

      <Section title="О себе">
        {[...biography, resume.careerPlans].map((paragraph) => (
          <p key={paragraph} className="mt-4 indent-[1.25cm] first:mt-0">
            <Fill>{paragraph}</Fill>
          </p>
        ))}
      </Section>

      <Section title="Видеовизитка">
        <IntroVideo />
      </Section>

      <Section title="Контактная информация">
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

/**
 * The video about the author: the home page only, as the masters portal asks. Without one
 * (the template) a placeholder of the same size holds its place.
 */
function IntroVideo() {
  // aspect-video: 16:9, so the page doesn't jump when the video's own size becomes known
  const box = "aspect-video w-full max-w-xl rounded-lg ring-1 ring-rule";
  if (!__HAS_VIDEO__)
    return (
      <div className={`grid place-items-center text-sm ${box}`}>
        <Fill>[[Видео — yarn video запись.mp4]]</Fill>
      </div>
    );
  return (
    <video
      poster="./video-poster.jpg" // the picture shown before the first play
      controls
      preload="metadata" // only the length and size; the video itself loads on play
      playsInline // iPhones: play in the page instead of opening full screen
      aria-label="Видеовизитка"
      className={`bg-black object-contain ${box}`}
    >
      {/* the browser plays the first source that works: GitHub's, or else the site's own */}
      <source src={fullVideoUrl} type="video/mp4" />
      <source src="./video.mp4" type="video/mp4" />
    </video>
  );
}

/** One résumé section: a heading and its content, spaced alike. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-16 max-w-3xl">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/**
 * Label/value rows, a ruled line between them like the Timeline below: the label above the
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

type TimelineItem = {
  years: string;
  place: string;
  note: string;
};

/** «Образование» and «Опыт работы»: the years on the left, the place and a note beside them. */
function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol>
      {items.map((item) => (
        <li
          key={item.place}
          className="grid gap-x-10 gap-y-1 border-t border-rule py-6 sm:grid-cols-[10rem_1fr]"
        >
          <p className="font-mono text-sm text-muted">
            <Fill>{item.years}</Fill>
          </p>
          <div>
            <h3 className="text-lg font-semibold">
              <Fill>{item.place}</Fill>
            </h3>
            <p className="mt-1 text-muted">
              <Fill>{item.note}</Fill>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
