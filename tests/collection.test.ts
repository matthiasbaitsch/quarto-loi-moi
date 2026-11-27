import { assertThrows } from "@std/assert";
import { join } from "@std/path";
import { Collection } from "../_extensions/loimoi/collection.ts";

// Each entry of `tests/invalid/settings/` is a learning material folder with one malformation in the settings of its
// collection `collection/`. Valid settings are those of the examples.
const invalid = new URL("invalid/settings/", import.meta.url).pathname;

Deno.test("settings: every entry in tests/invalid/settings fails", () => {
  for (const entry of Deno.readDirSync(invalid)) {
    const folder = join(invalid, entry.name, "collection");
    assertThrows(() => new Collection(folder), Error, undefined, `${entry.name} does not fail`);
  }
});
