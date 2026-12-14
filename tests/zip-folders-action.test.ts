import { assertThrows } from "@std/assert";
import { join } from "@std/path";
import { ZipFoldersAction } from "../_extensions/loimoi/actions/zip-folders-action.ts";
import { Folder } from "../_extensions/loimoi/folder.ts";
import { ItemFolder } from "../_extensions/loimoi/item-folder.ts";
import { SourceKit } from "../_extensions/loimoi/source-kit.ts";

// Each entry of `tests/invalid/zip-folders/` has one malformation; its folders are the subfolders of one item
const invalid = new URL("invalid/zip-folders/", import.meta.url).pathname;

Deno.test("zip-folders: every entry in tests/invalid/zip-folders fails", () => {
  const action = new ZipFoldersAction({ action: "zip-folders", from: "zip" });
  for (const entry of Deno.readDirSync(invalid)) {
    const root = join(invalid, entry.name);
    const kit = new SourceKit([], [...Deno.readDirSync(root)].map((subfolder) => new Folder(root, subfolder.name)));
    const folder = new ItemFolder(Deno.makeTempDirSync());
    assertThrows(() => action.run(kit, {}, folder), Error, undefined, `${entry.name} does not fail`);
  }
});
