import type { Master } from "../lib/master";
import { Fill } from "./fill";

/** Masters of past years: a link to each one's page and a line about it. */
export function MasterList({ masters }: { masters: Master[] }) {
  return (
    <ul className="mt-4">
      {masters.map((m) => (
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
  );
}
