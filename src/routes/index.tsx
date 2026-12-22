import { createFileRoute } from "@tanstack/react-router";
import { Fill } from "../components/fill";
import { headFor, person } from "../content/site";
import { about } from "../content/about";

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
    </>
  );
}
