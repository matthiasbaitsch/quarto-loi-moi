import { createHash } from "node:crypto";
import type { Collection } from "./collection.ts";
import { SourceKit } from "./source-kit.ts";
import { configFile, readYaml, replacePlaceholders, slug, Yaml } from "./utilities.ts";

// The values for one product, used as `${…}` in recipes and parts
export type ProductSheet = Record<string, string>;

// How things are named: the words in the collection's language and the name patterns
export class NamingConventions {
  readonly words: Record<string, string>;
  readonly name: string;
  readonly folderName: string;
  readonly baseName: string;
  readonly site: string;

  constructor(collection: Collection) {
    const settings = collection.settings;
    const wordsFile = configFile(`words/${settings.lang}.yml`, collection.folder);
    this.words = readYaml(wordsFile) as Record<string, string>;
    this.name = settings.name as string;
    this.folderName = settings["folder-name"] as string;
    this.baseName = settings["base-name"] as string;
    this.site = settings.site as string;
  }

  // `k`: number of the product; name and titles in `entry` override those from the kit; without `group-title` if
  // there is none; the patterns may use the values filled in before them
  productSheet(k: number, kit: SourceKit, entry: Yaml): ProductSheet {
    const sheet: ProductSheet = { "n": String(k), "nn": String(k).padStart(2, "0"), ...this.words };
    sheet["block-path"] = kit.blockName();
    sheet["block-folder"] = kit.blockName({ full: false });

    const title = (entry["product-title"] as string | undefined) ?? kit.blockTitle();
    if (title === undefined) {
      const product = entry.name ?? sheet["block-path"];
      const hint = "set product-title in _collection.yml or block-title in _about.yml";
      throw new Error(`No title for product ${product}: ${hint}`);
    }
    sheet["product-title"] = title;
    const groupTitle = (entry["group-title"] as string | undefined) ?? kit.groupTitle();
    if (groupTitle !== undefined) sheet["group-title"] = groupTitle;
    const titles = [groupTitle, title].filter((part) => part !== undefined);
    sheet["full-title"] = titles.join(": ");
    sheet["title-slug"] = slug(...titles);

    sheet.name = (entry.name as string | undefined) ?? replacePlaceholders(this.name, sheet);
    sheet.hash = createHash("sha1").update(`87362-${sheet.nn}-${sheet.name}`).digest("hex").slice(0, 8);
    sheet["folder-name"] = replacePlaceholders(this.folderName, sheet);
    sheet["base-name"] = replacePlaceholders(this.baseName, sheet);
    sheet.site = this.site;
    return sheet;
  }
}
