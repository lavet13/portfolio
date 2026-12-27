import { Dialog } from "radix-ui";
import { WORDS_PER_MINUTE, type Readability } from "../lib/readability";

/** 2.5349 -> "2,53" */
const number = (n: number, digits: number) =>
  n.toFixed(digits).replace("-", "−").replace(".", ",");

const scale = [
  { from: 70, range: "70–100", meaning: "простой текст" },
  { from: 50, range: "50–70", meaning: "нормально для взрослого читателя" },
  { from: 30, range: "30–50", meaning: "сложный текст" },
  { from: -Infinity, range: "ниже 30", meaning: "для специалистов" },
];

/** «Время чтения… Индекс удобочитаемости Флеша…», with a dialog that explains both numbers. */
export function ReadabilityNote({ value }: { value: Readability }) {
  const { sentenceLength, wordLength, index, words, minutes } = value;
  const current = scale.find((s) => index >= s.from);
  return (
    <Dialog.Root>
      <p className="text-sm text-muted">
        Время чтения: около {minutes} мин. Индекс удобочитаемости Флеша:{" "}
        {number(index, 0)}.{" "}
        {/* Trigger opens the dialog and gets the focus back when it closes */}
        <Dialog.Trigger className="cursor-pointer text-stamp underline underline-offset-4">
          Как это считается?
        </Dialog.Trigger>
      </p>
      {/* Portal: the dialog is rendered at the end of <body>, above the whole page */}
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out fixed inset-0 z-50 bg-paper/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="data-[state=open]:animate-surface-in data-[state=closed]:animate-surface-out fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-rule bg-surface p-6"
        >
          <Dialog.Title className="pr-10 text-lg font-semibold">
            Время чтения и удобочитаемость
          </Dialog.Title>
          <p className="mt-3">
            <b>Время чтения.</b> В тексте {words.toLocaleString("ru-RU")} слов,
            взрослый человек читает в среднем {WORDS_PER_MINUTE} слова в минуту:{" "}
            {words.toLocaleString("ru-RU")} ÷ {WORDS_PER_MINUTE} ≈ {minutes}{" "}
            мин.
          </p>
          <p className="mt-3">
            <b>Индекс Флеша</b> показывает, насколько легко читать текст: чем
            выше число, тем проще. Коэффициенты для русского языка подобрала И.
            В. Оборнева.
          </p>
          <p className="mt-4 rounded-md bg-paper p-3 font-mono text-sm">
            206,835 − 1,3 × ASL − 60,1 × ASW
            <br />= 206,835 − 1,3 × {number(sentenceLength, 1)} − 60,1 ×{" "}
            {number(wordLength, 2)} ≈ {number(index, 0)}
          </p>
          <ul className="mt-4 space-y-1 text-sm">
            <li>
              <b>ASL</b> — средняя длина предложения в словах:{" "}
              {number(sentenceLength, 1)}
            </li>
            <li>
              <b>ASW</b> — средняя длина слова в слогах: {number(wordLength, 2)}
            </li>
          </ul>
          <table className="mt-4 w-full text-left text-sm">
            <tbody>
              {scale.map((s) => (
                <tr
                  key={s.range}
                  className={
                    s === current
                      ? "border-t border-rule font-semibold"
                      : "border-t border-rule text-muted"
                  }
                >
                  <td className="py-2 pr-4 whitespace-nowrap">{s.range}</td>
                  <td className="py-2">
                    {s.meaning}
                    {s === current && " ← этот реферат"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-muted">
            Заголовки, таблицы, подписи к рисункам и список источников не
            учитываются.
          </p>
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
