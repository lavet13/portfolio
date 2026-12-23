import { existsSync } from "node:fs";
import { convertDocx } from "./docx.ts";

/**
 * Converts the реферат for the /diss/ page.
 *
 * Usage: node scripts/docx-to-html.ts <input.docx> <output.html>
 */
// argv is ["/usr/bin/node", "scripts/docx-to-html.ts", "<input>", "<output>"]
const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error(
    "usage: node scripts/docx-to-html.ts <input.docx> <output.html>",
  );
  process.exit(1);
}

// The template branch has no document: nothing to convert, and the build goes on
// (/diss/ then shows its placeholder sections).
if (!existsSync(input)) {
  console.log(`${input} not found: skipping the conversion`);
  process.exit(0);
}

const { kb } = await convertDocx({ input, output, page: "diss/" });
console.log(`${output}: ${Math.round(kb)} KB`);
