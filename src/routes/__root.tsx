import { HeadContent, Outlet, createRootRoute } from "@tanstack/react-router";
import { EndpointNav } from "../components/endpoint-nav";
import { RequestLine } from "../components/request-line";
import { ThemeToggle } from "../components/theme-toggle";
import { resume } from "../content/resume";
import { headFor, person } from "../content/site";
import { GoUp } from "../components/go-up";
import { PersonHeader } from "../components/person-header";

export const Route = createRootRoute({
  head: () => headFor("/"),
  component: RootComponent,
  notFoundComponent: NotFound,
});

function RootComponent() {
  const email = resume.contacts.find((c) => c.href?.startsWith("mailto:"));
  return (
    <>
      <HeadContent />
      <GoUp />
      <div className="min-h-dvh">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 text-sm">
          <div className="flex gap-5 text-muted">
            <a href="https://donntu.ru" className="hover:text-ink">
              {person.universityShort}
            </a>
            <a href="https://masters.donntu.ru" className="hover:text-ink">
              Портал магистров
            </a>
          </div>
          <ThemeToggle />
        </header>

        {/* the portal wants the author's facts at the top of every page, not only the home page */}
        <PersonHeader />

        {/* id: where a new page opens once the header is scrolled away (lib/open-below-header.ts).
            md:pt-10 = the nav's sticky top-10, so the nav stays in the same place then.
            min-h-dvh: a short page can be scrolled that far too; content-start: without it the
            grid would spread its rows over that height */}
        <div
          id="content"
          className="mx-auto grid min-h-dvh max-w-6xl content-start gap-x-16 gap-y-8 px-5 pt-6 pb-24 md:grid-cols-[13rem_1fr] md:pt-10"
        >
          <aside className="min-w-0 md:sticky md:top-10 md:self-start">
            <EndpointNav />
          </aside>

          {/* text-align and hyphens are inherited: set once here, they reach every paragraph of
              every page (hyphens keep the gaps between the words even). Headings: index.css */}
          <main className="min-w-0 text-justify hyphens-auto">
            <RequestLine />
            {/* view-transition-name gives the page its own cross-fade (see index.css) */}
            <div className="mt-10 [view-transition-name:page]">
              <Outlet />
            </div>
          </main>
        </div>

        <footer className="mx-auto max-w-6xl border-t border-rule px-5 py-8 text-sm text-muted">
          {person.university}
          {email?.href && (
            <>
              {" · "}
              <a href={email.href} className="hover:text-ink">
                {email.value}
              </a>
            </>
          )}
        </footer>
      </div>
    </>
  );
}

function NotFound() {
  return (
    <section>
      <h1 className="text-3xl font-bold tracking-tight">Такой страницы нет</h1>
      <p className="mt-4 text-muted">
        Проверьте адрес или выберите раздел в меню.
      </p>
    </section>
  );
}
