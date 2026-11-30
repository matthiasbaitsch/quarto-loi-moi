import { Action } from "./actions/action.ts";
import { ArchiveAction } from "./actions/archive-action.ts";
import { QuartoFileAction } from "./actions/quarto-file-action.ts";
import { ProductFolder } from "./product-folder.ts";
import type { Job } from "./job-planner.ts";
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
  static read(name: string, folder: string, given: Record<string, string>): Recipe {
    const yaml = readYaml(configFile(`recipes/${name}.yml`, folder));
    const options = { ...defaultOptions(yaml), ...given };
    return new Recipe([
      ...entries(yaml, "quarto-files", options).map((entry) => new QuartoFileAction(entry)),
      ...entries(yaml, "archives", options).map((entry) => new ArchiveAction(entry)),
    ]);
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

// The entries of `key` whose `when` matches the options
function entries(yaml: Yaml, key: string, options: Record<string, string>): Yaml[] {
  const all = (yaml[key] ?? []) as Yaml[];
  return all.filter((entry) =>
    Object.entries((entry.when ?? {}) as Yaml).every(([option, value]) => options[option] === value)
  );
}

// The declared default of each option
function defaultOptions(yaml: Yaml): Record<string, string> {
  const declared = (yaml.options ?? {}) as Record<string, Option>;
  return Object.fromEntries(Object.entries(declared).map(([name, option]) => [name, option.default]));
}
