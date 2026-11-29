import { assertEquals, assertThrows } from "@std/assert";
import { join } from "@std/path";
import { Configuration } from "../_extensions/loimoi/configuration.ts";

// A learning material folder with `_loimoi.yml` and a collection `collection/` with `_collection.yml`
const folder = new URL("configuration/", import.meta.url).pathname;

Deno.test("configuration: the values of the file, otherwise the defaults", () => {
  const course = Configuration.read(folder);
  assertEquals(course.getString("shelf"), "generated");
  assertEquals(course.getString("base-name"), "${folder-name}");
});

Deno.test("configuration: a collection's values replace its course's", () => {
  const collection = Configuration.read(join(folder, "collection"));
  assertEquals(collection.getString("link-format"), "html"); // in both files
  assertEquals(collection.getString("name"), "${title-slug}"); // only in the course's
  assertEquals(collection.getString("folder-name"), "${nn}-${name}"); // in neither: the default
  assertEquals(collection.getNumber("first-number"), 3);
});

Deno.test("configuration: a key not allowed is an error", () => {
  const collection = Configuration.read(join(folder, "collection"));
  assertThrows(() => collection.getString("shelf"));
});
