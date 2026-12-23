import type { Work } from "../lib/work.ts";

/**
 * The works on /library/ that have a full-text page: the student's own articles and practice
 * reports, and the supervisor's publications. Each one's .docx is in src/content/works/.
 * Only a type import here: Node reads this file as it is when it converts the works
 * (scripts/works.ts), and drops `import type` without loading anything.
 */
export const works: Work[] = [];
