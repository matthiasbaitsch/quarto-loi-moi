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
  readonly procedure: Action[]; // the actions in the order of the recipe

  constructor(procedure: Action[]) {
    this.procedure = procedure;
  }

  // The recipe `name` for the collection in `folder`; only the actions whose `when` matches the options, in the order
  // of the recipe
  static read(name: string, folder: string, recipeOptions: Record<string, string>): Recipe {
    const definition = readYaml(configFile(`recipes/${name}.yml`, folder));
    const options = { ...defaultOptions(definition), ...recipeOptions };
    const procedure: Action[] = [];
    for (const settings of definition.procedure as Yaml[]) {
      if (applies(settings, options)) procedure.push(createAction(settings));
    }
    return new Recipe(procedure);
  }

  // In the folder of the product on the shelf; the values from `provides` are known before the first action runs
  run(job: Job, shelfFolder: string): void {
    const folder = new ProductFolder(join(shelfFolder, job.sheet["folder-name"]));
    Deno.mkdirSync(folder.folder);
    const values = { ...job.sheet };
    for (const action of this.procedure) {
      if (action.provides !== undefined) values[action.provides] = action.file(values);
    }
    for (const action of this.procedure) action.run(job.kit, values, folder);
  }
}

// Whether the `when` of an action matches the options
function applies(settings: Yaml, options: Record<string, string>): boolean {
  return Object.entries((settings.when ?? {}) as Yaml).every(([option, value]) => options[option] === value);
}

// An entry of `actions`, by its key `action`: `quarto-file` or `archive`
function createAction(settings: Yaml): Action {
  return settings.action === "archive" ? new ArchiveAction(settings) : new QuartoFileAction(settings);
}

// The declared default of each option
function defaultOptions(definition: Yaml): Record<string, string> {
  const declared = (definition.options ?? {}) as Record<string, Option>;
  return Object.fromEntries(Object.entries(declared).map(([name, option]) => [name, option.default]));
}
