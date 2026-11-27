import { ensureDirSync, existsSync } from "jsr:@std/fs@1";
import { basename, dirname, relative } from "jsr:@std/path@1";
import { CodeReplacement } from "../code-replacement.ts";
import { MergeSetupCells } from "../processing-steps/merge-setup-cells.ts";
import { Pipeline } from "../processing-steps/pipeline.ts";
import { ReplaceCode } from "../processing-steps/replace-code.ts";
import { ReplacePlaceholders } from "../processing-steps/replace-placeholders.ts";
import { ProductFolder } from "../product-folder.ts";
import { SourceKit } from "../source-kit.ts";
import { QmdDocument } from "../qmd-document.ts";
import { replacePlaceholders, studentFiles, Yaml } from "../utilities.ts";
import { ProductSheet } from "../naming-conventions.ts";
import { Action } from "./action.ts";

export class QuartoFileAction extends Action {
  readonly title?: string;
  readonly subtitle?: string;
  readonly process: string[];
  readonly format: string; // `qmd` or `ipynb`
  readonly zip: boolean; // the file zipped and deleted
  readonly link?: string; // label on the link pages, with placeholders
  readonly replacements: CodeReplacement[];

  constructor(settings: Yaml, replacements: CodeReplacement[]) {
    super(settings);
    this.replacements = replacements;
    this.title = settings.title as string | undefined;
    this.subtitle = settings.subtitle as string | undefined;
    this.process = (settings.process ?? []) as string[];
    this.format = (settings.format ?? "qmd") as string;
    this.zip = (settings.zip ?? false) as boolean;
    this.link = settings.link as string | undefined;
  }

  file(sheet: ProductSheet): string {
    return `${replacePlaceholders(this.name, sheet)}.${this.zip ? "zip" : this.format}`;
  }

  run(kit: SourceKit, sheet: ProductSheet, folder: ProductFolder): void {
    const pipeline = new Pipeline({
      srcFiles: kit.files("src/*", { absolute: true }),
      appendix: sheet.appendix,
    });
    pipeline.addStep(new ReplacePlaceholders(sheet));
    pipeline.addStep(new MergeSetupCells());
    for (const step of this.process) {
      pipeline.addStep(step);
      pipeline.addStep(new ReplaceCode(step, this.replacements));
    }
    const doc = pipeline.run(kit.document());

    const header = { ...doc.header };
    if (this.title !== undefined) header.title = replacePlaceholders(this.title, sheet);
    if (this.subtitle !== undefined) header.subtitle = replacePlaceholders(this.subtitle, sheet);
    const name = replacePlaceholders(this.name, sheet);
    const file = folder.path(`${name}.${this.format}`);
    ensureDirSync(dirname(file));
    new QmdDocument(header, doc.nodes).write(file);
    if (this.zip) {
      folder.zip({ [basename(file)]: Deno.readFileSync(file) }, `${name}.zip`);
      Deno.removeSync(file);
    }
    const target = folder.sub(dirname(name));
    copyImages(doc, kit, target);
    copyFolders(kit, target, this.process.includes("exercise-scaffold"));
  }
}

// The folders of the compartments next to the written file. Folders with a special meaning, neither of them into
// work files: `src/` holds the code of the solution, copied; `zip/<name>/` is an extra download, becomes
// `<name>.zip`. All other folders copied.
function copyFolders(kit: SourceKit, folder: ProductFolder, workFiles: boolean): void {
  const zips: Record<string, Record<string, Uint8Array>> = {};
  for (const [path, source] of folderFiles(kit)) {
    const [top, name] = path.split("/");
    if (top === "zip") {
      zips[name] ??= {};
      zips[name][relative("zip", path)] = Deno.readFileSync(source);
    } else if (top !== "src") {
      folder.copy(source, path);
    } else if (!workFiles) {
      folder.copy(source, path);
    }
  }
  if (!workFiles) {
    for (const [name, files] of Object.entries(zips)) folder.zip(files, `${name}.zip`);
  }
}

// Images referenced with a relative path, e.g. `![](images/sequence.svg)`, copied next to the written file
function copyImages(doc: QmdDocument, kit: SourceKit, folder: ProductFolder): void {
  for (const [, image] of doc.text().matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
    if (!image.includes("://") && !image.startsWith("/")) {
      const source = kit.compartments.map((compartment) => compartment.absolutePath(image)).find((path) =>
        existsSync(path)
      );
      if (source === undefined) throw new Error(`Image not found: ${image}`);
      folder.copy(source, image);
    }
  }
}

// The files in the folders of every compartment as pairs (e.g. `data/fibonacci.csv`, absolute path), copied next to
// the written file so code like `read.csv("data/…")` runs there; not the files directly in the compartment.
// Pairs, not a record: two compartments may have a file with the same path
function folderFiles(kit: SourceKit): [string, string][] {
  return kit.compartments.flatMap((compartment) => {
    const root = compartment.absolutePath();
    const paths = studentFiles(root).map((source): [string, string] => [relative(root, source), source]);
    return paths.filter(([path]) => dirname(path) !== ".");
  });
}
