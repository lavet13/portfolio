/** A master of past years: in «Похожие работы» (/diss/) and «Похожие увлечения» (/ind/). */
export type Master = {
  name: string;
  year: number;
  /** The work's topic, or what the hobbies have in common. */
  note: string;
  /** Their page on the masters portal. */
  href: string;
};
