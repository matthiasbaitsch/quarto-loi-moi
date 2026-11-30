import { basename } from "jsr:@std/path@1";
import { ProductFolder } from "../product-folder.ts";
import { ProductSheet } from "../product-sheet-maker.ts";
import { SourceKit } from "../source-kit.ts";
import { replacePlaceholders } from "../utilities.ts";
import { DocumentAction } from "./document-action.ts";

// A Jupyter notebook from the `.qmd` files of the compartments; zipped, as GitHub Pages serves `.ipynb` as text
export class NotebookAction extends DocumentAction {
  file(sheet: ProductSheet): string {
    return `${replacePlaceholders(this.name, sheet)}.zip`;
  }

  run(kit: SourceKit, sheet: ProductSheet, folder: ProductFolder): void {
    const doc = this.document(kit.document(), kit, sheet);
    const name = replacePlaceholders(this.name, sheet);
    folder.zip({ [`${basename(name)}.ipynb`]: new TextEncoder().encode(doc.ipynb()) }, `${name}.zip`);
  }
}
