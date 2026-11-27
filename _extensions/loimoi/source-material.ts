import { dirname, relative } from "jsr:@std/path@1";
import { walkSync } from "jsr:@std/fs@1";
import { BuildingBlock } from "./building-block.ts";
import { Folder } from "./folder.ts";
import { SourceKit } from "./source-kit.ts";

export class SourceMaterial {
  readonly rootFolder: string;

  constructor(rootFolder: string) {
    this.rootFolder = rootFolder;
  }

  // `paths`: paths of the compartments, building block and compartment
  kit(paths: string[]): SourceKit {
    const compartments = paths.map((path) => new Folder(this.rootFolder, path));
    const blocks = paths.map((path) => new BuildingBlock(this.rootFolder, dirname(path)));
    return new SourceKit(blocks, compartments);
  }

  // The building blocks with the compartment `compartment`, in folder order
  defaultBlocks(compartment: string): string[] {
    const hidden = /\/[_.][^/]*$/; // last part of the path starts with `_` or `.`
    const blocks: string[] = [];
    for (const folder of walkSync(this.rootFolder, { includeFiles: false, skip: [hidden] })) {
      if (folder.name === compartment) blocks.push(relative(this.rootFolder, dirname(folder.path)));
    }
    return blocks.sort();
  }
}
