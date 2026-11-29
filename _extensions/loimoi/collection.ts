import { existsSync } from "jsr:@std/fs@1";
import type { CollectionSettings } from "./settings.ts";

// A folder with products of one kind; works with the settings it gets
export class Collection {
  readonly folder: string;
  readonly settings: CollectionSettings;

  constructor(folder: string, settings: CollectionSettings) {
    this.folder = folder;
    this.settings = settings;
  }

  // An empty shelf: the products of the last run removed
  prepareShelf(): void {
    const folder = this.settings.shelfFolder;
    if (existsSync(folder)) Deno.removeSync(folder, { recursive: true });
    Deno.mkdirSync(folder);
  }
}
