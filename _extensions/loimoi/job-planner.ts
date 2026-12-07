import { join } from "jsr:@std/path@1";
import type { Collection } from "./collection.ts";
import { ProductSheet, ProductSheetMaker } from "./product-sheet-maker.ts";
import { SourceKit } from "./source-kit.ts";
import { SourceMaterial } from "./source-material.ts";

// Everything needed to make one product
export interface Job {
  kit: SourceKit;
  sheet: ProductSheet;
}

// The jobs of a collection: kits from the source material, product sheets from the product sheet maker
export class JobPlanner {
  readonly collection: Collection;
  readonly sourceMaterial: SourceMaterial;
  readonly sheetMaker: ProductSheetMaker;

  constructor(collection: Collection) {
    this.collection = collection;
    this.sourceMaterial = new SourceMaterial(collection.settings.sourceMaterialFolder);
    this.sheetMaker = new ProductSheetMaker(collection);
  }

  // A job for each item, without items one per building block that has the compartment
  jobs(): Job[] {
    const settings = this.collection.settings;
    const items = settings.items ??
      this.sourceMaterial.defaultBlocks(settings.compartmentName).map((block) => ({ blocks: [block] }));
    return items.map((item, i) => {
      const kit = this.sourceMaterial.kit(item.blocks.map((block) => join(block, settings.compartmentName)));
      return { kit, sheet: this.sheetMaker.make(settings.firstNumber + i, kit, item) };
    });
  }
}
