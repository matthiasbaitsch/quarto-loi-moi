import { assertEquals, assertThrows } from "@std/assert";
import { ensureDirSync } from "@std/fs";
import { join } from "@std/path";
import { resolve, SettingsResolver } from "../_extensions/loimoi/settings-resolver.ts";

// Each entry of `tests/invalid/settings/` is a learning material folder with one malformation in the settings of the
// course or of its collection `collection/`. Valid settings are those of the examples.
const invalid = new URL("invalid/settings/", import.meta.url).pathname;

Deno.test("settings: every entry in tests/invalid/settings fails", () => {
  for (const entry of Deno.readDirSync(invalid)) {
    const folder = join(invalid, entry.name);
    assertThrows(
      () => new SettingsResolver(folder).collectionSettings(join(folder, "collection")),
      Error,
      undefined,
      `${entry.name} does not fail`,
    );
  }
});

Deno.test("resolve: upward from the given folder, exactly one of the names", () => {
  const course = Deno.realPathSync(Deno.makeTempDirSync());
  const collectionFolder = join(course, "lernpfad/aufgaben");
  ensureDirSync(collectionFolder);
  assertThrows(() => resolve(["bausteine", "source-material"], collectionFolder), Error, "found 0");

  ensureDirSync(join(course, "bausteine"));
  assertEquals(resolve(["bausteine", "source-material"], collectionFolder), join(course, "bausteine"));

  ensureDirSync(join(course, "source-material"));
  assertThrows(() => resolve(["bausteine", "source-material"], collectionFolder), Error, "found 2");
});
