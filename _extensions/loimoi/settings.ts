import type { Configuration } from "./configuration.ts";
import type { Recipe } from "./recipe.ts";

export interface CourseSettings {
  shelfName: string;
  site: string;
  sourceMaterialFolder: string;
}

export interface CollectionSettings {
  baseNamePattern: string;
  book: boolean; // the Quarto project is a book, each product a chapter
  bookTitle: string; // `book: title`, otherwise the name of the collection folder
  compartmentName: string;
  firstNumber: number;
  folderNamePattern: string;
  fullTitlePattern?: string; // without it, the group title and the product title
  items?: ItemSettings[];
  linkFormat: string;
  namePattern: string;
  outputFolder: string;
  recipe: Recipe;
  shelfFolder: string;
  site: string;
  sourceMaterialFolder: string;
  words: Record<string, string>;
}

// An item; the patterns override those of `each-item`
export class ItemSettings {
  readonly baseName?: string;
  readonly blocks: string[];
  readonly folderName?: string;
  readonly fullTitle?: string;
  readonly groupTitle?: string;
  readonly name?: string;
  readonly productTitle?: string;

  constructor(configuration: Configuration) {
    this.baseName = configuration.getOptionalString("base-name");
    this.blocks = configuration.getStrings("blocks");
    this.folderName = configuration.getOptionalString("folder-name");
    this.fullTitle = configuration.getOptionalString("full-title");
    this.groupTitle = configuration.getOptionalString("group-title");
    this.name = configuration.getOptionalString("name");
    this.productTitle = configuration.getOptionalString("product-title");
  }
}
