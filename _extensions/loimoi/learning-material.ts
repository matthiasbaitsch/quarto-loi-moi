import { existsSync } from "jsr:@std/fs@1";
import { join } from "jsr:@std/path@1";
import { Collection } from "./collection.ts";
import { SettingsResolver } from "./settings-resolver.ts";

export class LearningMaterial {
  readonly folder: string;
  readonly resolver: SettingsResolver;

  constructor(folder: string) {
    this.folder = folder;
    this.resolver = new SettingsResolver(folder);
  }

  collection(name: string): Collection {
    const folder = join(this.folder, name);
    return new Collection(folder, this.resolver.collectionSettings(folder));
  }

  collections(): Collection[] {
    return [...Deno.readDirSync(this.folder)]
      .filter((entry) => entry.isDirectory && existsSync(join(this.folder, entry.name, "_collection.yml")))
      .map((entry) => entry.name)
      .sort()
      .map((name) => this.collection(name));
  }
}
