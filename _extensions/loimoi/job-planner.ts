import { basename, join } from "jsr:@std/path@1";
import { Collection } from "./collection.ts";
import { NamingConventions, ProductSheet } from "./naming-conventions.ts";
import { SourceKit } from "./source-kit.ts";
import { SourceMaterial } from "./source-material.ts";

// Everything needed to make one product
export interface Job {
  kit: SourceKit;
  sheet: ProductSheet;
}

// The jobs of a collection: kits from the source material, product sheets from the naming conventions
export class JobPlanner {
  readonly collection: Collection;
  readonly sourceMaterial: SourceMaterial;
  readonly naming: NamingConventions;

  constructor(collection: Collection) {
    this.collection = collection;
    this.sourceMaterial = new SourceMaterial(collection.sourceMaterialFolder());
    this.naming = new NamingConventions(collection);
  }

  // A job for each entry, without `products` one per building block that has the compartment; errors name the
  // collection, as the link pages plan the jobs of all collections
  jobs(): Job[] {
    const compartment = this.collection.compartment;
    try {
      const entries = this.collection.entries ??
        this.sourceMaterial.defaultBlocks(compartment).map((block) => ({ blocks: [block] }));
      const firstNumber = this.collection.settings["first-number"] as number;
      return entries.map((entry, i) => {
        const kit = this.sourceMaterial.kit((entry.blocks as string[]).map((block) => join(block, compartment)));
        return { kit, sheet: this.naming.productSheet(firstNumber + i, kit, entry) };
      });
    } catch (error) {
      throw new Error(`Collection ${basename(this.collection.folder)}: ${(error as Error).message}`);
    }
  }
}
