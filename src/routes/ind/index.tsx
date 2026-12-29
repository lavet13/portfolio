import { createFileRoute } from "@tanstack/react-router";
import { Fill } from "../../components/fill";
import { MasterList } from "../../components/master-list";
import { hobby } from "../../content/hobby";
import { headFor, pages } from "../../content/site";

export const Route = createFileRoute("/ind/")({
  head: () => headFor("/ind/"),
  component: IndividualPage,
});

/** The author's hobby and the masters of past years who share it (src/content/hobby.ts). */
function IndividualPage() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight hyphens-auto wrap-break-word sm:text-3xl">
        {pages["/ind/"].label}
      </h1>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-xl font-semibold">
          <Fill>{hobby.heading}</Fill>
        </h2>
        {hobby.text.map((paragraph) => (
          <p key={paragraph} className="mt-4 indent-[1.25cm]">
            <Fill>{paragraph}</Fill>
          </p>
        ))}
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl font-semibold">Мои увлечения</h2>
        <p className="mt-4 indent-[1.25cm]">
          <Fill>{hobby.interests}</Fill>
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl font-semibold">
          Похожие увлечения магистров прошлых лет
        </h2>
        <MasterList masters={hobby.masters} />
      </section>
    </>
  );
}
