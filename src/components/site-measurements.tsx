import { useState } from "react";
import { Dialog } from "radix-ui";
import { measuredRows, status, type Measurements } from "../lib/measurements";

/**
 * «Параметры сайта»: a button that opens the site's sizes next to the limits of the оценочный
 * лист. The numbers are measured by scripts/measure.ts at the end of `yarn build`, which writes
 * them to dist/measurements.json; the file is fetched when the dialog opens.
 */
export function SiteMeasurements() {
  const [measurements, setMeasurements] = useState<Measurements | null>(null);

  async function load(open: boolean) {
    if (!open || measurements) return; // closing, or already loaded
    try {
      const response = await fetch("./measurements.json");
      if (response.ok) setMeasurements(await response.json());
    } catch {
      // no file (`yarn dev` doesn't build the site): the dialog says so
    }
  }

  return (
    <Dialog.Root onOpenChange={load}>
      <Dialog.Trigger className="cursor-pointer underline underline-offset-4 hover:text-ink">
        Параметры сайта
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out fixed inset-0 z-50 bg-paper/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="data-[state=open]:animate-surface-in data-[state=closed]:animate-surface-out fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-lg border border-rule bg-surface p-6"
        >
          <Dialog.Title className="pr-10 text-lg font-semibold">
            Параметры сайта
          </Dialog.Title>
          {measurements ? (
            <table className="mt-4 w-full text-sm">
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
                    <td className="py-2 pr-4">{row.value(measurements)}</td>
                    <td className="py-2 pr-4 text-muted">{row.limit}</td>
                    <td className="py-2">{status(row.ok(measurements))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-4 text-muted">
              Замеры появляются в собранном сайте, после yarn build.
            </p>
          )}
          <Dialog.Close
            aria-label="Закрыть"
            className="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-full hover:bg-paper"
          >
            ✕
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
