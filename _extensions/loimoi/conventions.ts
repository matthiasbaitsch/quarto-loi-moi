import { readYaml } from "./utilities.ts";

const yaml = readYaml(new URL("./config/conventions.yml", import.meta.url).pathname);

// What loi-moi infers from folder names; from the built-in `conventions.yml`
export class Conventions {
  private static readonly recipes = yaml["collection-recipes"] as Record<string, string>;
  private static readonly compartments = yaml.compartments as Record<string, Record<string, string>>;
  private static readonly languages = yaml["collection-languages"] as Record<string, string>;
  private static readonly names = yaml.names as Record<string, string[]>;

  static recipeName(collectionName: string): string | undefined {
    return Conventions.recipes[collectionName];
  }

  static compartmentName(recipeName: string, collectionName: string): string | undefined {
    return Conventions.compartments[recipeName]?.[collectionName];
  }

  static lang(collectionName: string): string | undefined {
    return Conventions.languages[collectionName];
  }

  static sourceMaterialNames(): string[] {
    return Conventions.names["source-material"];
  }
}
