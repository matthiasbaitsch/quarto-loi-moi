import { assertStringIncludes } from "@std/assert";
import { join } from "@std/path";

// Each folder in `tests/invalid/term-papers/` is a year of term papers with one malformation
const invalid = new URL("invalid/term-papers/", import.meta.url).pathname;
const script = new URL("../_extensions/loimoi/term-papers.ts", import.meta.url).pathname;

const messages: Record<string, string> = {
  "missing-value": "Topic topic: no value for ${deadline}",
  "no-content": "No line ${content} in template.qmd",
  "no-title": "Topic topic: no title",
};

for (const [name, message] of Object.entries(messages)) {
  Deno.test(`term papers: ${name}`, () => {
    const cwd = join(invalid, name);
    const output = new Deno.Command("deno", { args: ["run", "--allow-all", script], cwd }).outputSync();
    assertStringIncludes(new TextDecoder().decode(output.stderr), message);
  });
}
