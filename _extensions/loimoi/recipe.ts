import { Action } from "./actions/action.ts";
import { ArchiveAction } from "./actions/archive-action.ts";
import { QuartoFileAction } from "./actions/quarto-file-action.ts";
import { ProductFolder } from "./product-folder.ts";
import type { Job } from "./job-planner.ts";
import { existsSync } from "jsr:@std/fs@1";
import { join } from "jsr:@std/path@1";
import { configFile, readYaml, Yaml } from "./utilities.ts";

interface Option {
  values: string[];
  default: string;
}

export class Recipe {
  readonly actions: Action[];

  constructor(actions: Action[]) {
    this.actions = actions;
  }

  // The recipe `name` for the collection in `folder`; only the actions whose `when` matches the options
  static read(name: string, folder: string, options: Record<string, string>): Recipe {
    const file = configFile(`recipes/${name}.yml`, folder);
    if (!existsSync(file)) throw new Error(`Recipe not found: ${file}`);
    const yaml = readYaml(file);
    const chosen = choose((yaml.options ?? {}) as Record<string, Option>, options, file);
    const matches = (entry: Yaml) =>
      Object.entries((entry.when ?? {}) as Yaml).every(([option, value]) => chosen[option] === value);
    const quartoFiles = ((yaml["quarto-files"] ?? []) as Yaml[]).filter(matches);
    const archives = ((yaml.archives ?? []) as Yaml[]).filter(matches);
    const actions = [
      ...quartoFiles.map((entry) => new QuartoFileAction(entry)),
      ...archives.map((entry) => new ArchiveAction(entry)),
    ];
    return new Recipe(actions);
  }

  // In the folder of the product on the shelf; the values from `provides` are known before the first action runs
  run(job: Job, shelfFolder: string): void {
    const folder = new ProductFolder(join(shelfFolder, job.sheet["folder-name"]));
    Deno.mkdirSync(folder.folder);
    const values = { ...job.sheet };
    for (const action of this.actions) {
      if (action.provides !== undefined) values[action.provides] = action.file(values);
    }
    for (const action of this.actions) action.run(job.kit, values, folder);
  }
}

// Given options checked against the declared ones, defaults for the others
function choose(declared: Record<string, Option>, given: Record<string, string>, file: string) {
  for (const [name, value] of Object.entries(given)) {
    if (!(name in declared)) throw new Error(`Unknown option ${name} for recipe ${file}`);
    if (!declared[name].values.includes(value)) throw new Error(`Unknown value ${value} of option ${name}`);
  }
  const chosen: Record<string, string> = {};
  for (const [name, option] of Object.entries(declared)) chosen[name] = given[name] ?? option.default;
  return chosen;
}
