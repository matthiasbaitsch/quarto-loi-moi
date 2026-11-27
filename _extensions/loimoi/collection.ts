import { existsSync } from "jsr:@std/fs@1";
import { basename, dirname, join } from "jsr:@std/path@1";
import { CodeReplacement } from "./code-replacement.ts";
import { Recipe } from "./recipe.ts";
import { configFile, conventions, gitHubPages, quartoConfig, readYaml, resolve, Yaml } from "./utilities.ts";

const settingsFile = new URL("./config/settings.yml", import.meta.url).pathname;

// What the teacher configured: `_collection.yml` over `learning-material/_loimoi.yml`, every default filled in; all
// checks here
export class Collection {
  readonly folder: string;
  readonly settings: Yaml;
  readonly compartment: string;
  readonly entries?: Yaml[]; // the entries of `products`, missing without

  constructor(folder: string) {
    this.folder = folder;
    const name = basename(folder);
    const rules = conventions(folder);
    const collectionFile = join(folder, "_collection.yml");
    if (!existsSync(collectionFile)) throw new Error(`Not a collection, no _collection.yml: ${folder}`);

    const defaults = readYaml(settingsFile) as Record<string, Yaml>;
    const course = readSettings(join(this.learningMaterialFolder(), "_loimoi.yml"), [defaults.course, defaults.both]);
    const own = readSettings(collectionFile, [defaults.collection, defaults.both]);
    const settings = { ...defaults.course, ...defaults.both, ...defaults.collection, ...course, ...own };

    const linkFormat = settings["link-format"];
    if (linkFormat !== "html" && linkFormat !== "pdf") {
      throw new Error(`link-format must be html or pdf, not ${linkFormat}`);
    }

    const quarto = quartoConfig(folder);
    const languages = (rules["collection-languages"] ?? {}) as Record<string, string>;
    settings.lang ??= quarto.lang ?? languages[name] ?? "en";

    settings.site ??= gitHubPages(folder) ?? "site-not-set";

    if (settings["source-material"] === null) {
      const names = (rules.names ?? {}) as Record<string, string[]>;
      settings["source-material"] = resolve(names["source-material"] ?? [], folder);
    } else {
      const sourceMaterialFolder = join(this.learningMaterialFolder(), settings["source-material"] as string);
      if (!existsSync(sourceMaterialFolder)) {
        throw new Error(`source-material in _loimoi.yml: no folder ${sourceMaterialFolder}`);
      }
      settings["source-material"] = sourceMaterialFolder;
    }

    const recipes = (rules["collection-recipes"] ?? {}) as Record<string, string>;
    settings.recipe ??= recipes[name];
    if (settings.recipe === undefined) throw new Error(`No recipe for collection ${name} in conventions.yml`);

    const compartments = (rules.compartments ?? {}) as Record<string, Record<string, string>>;
    settings.compartment ??= compartments[settings.recipe as string]?.[name];
    if (settings.compartment === undefined) {
      throw new Error(`No compartment for collection ${name}: set compartment in _collection.yml`);
    }

    this.settings = settings;
    this.compartment = settings.compartment as string;
    this.entries = settings.products === null ? undefined : settings.products as Yaml[];
  }

  sourceMaterialFolder(): string {
    return this.settings["source-material"] as string;
  }

  shelfFolder(): string {
    return join(this.folder, this.settings.shelf as string);
  }

  // An empty shelf: the products of the last run removed
  prepareShelf(): void {
    const folder = this.shelfFolder();
    if (existsSync(folder)) Deno.removeSync(folder, { recursive: true });
    Deno.mkdirSync(folder);
  }

  recipe(): Recipe {
    const file = configFile(`recipes/${this.settings.recipe}.yml`, this.folder);
    const replacements = CodeReplacement.read(configFile("code-replacements.yml", this.folder));
    return Recipe.read(file, this.settings.options as Record<string, string>, this.shelfFolder(), replacements);
  }

  private learningMaterialFolder(): string {
    return dirname(this.folder);
  }
}

// The settings in `file`, which may only contain the keys of `allowed`
function readSettings(file: string, allowed: Yaml[]): Yaml {
  const settings = readYaml(file);
  const keys = allowed.flatMap((group) => Object.keys(group));
  const wrong = Object.keys(settings).filter((key) => !keys.includes(key));
  if (wrong.length > 0) throw new Error(`Settings not allowed in ${file}: ${wrong.join(", ")}`);
  return settings;
}
