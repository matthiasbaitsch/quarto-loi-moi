import { crypto } from "@std/crypto";
import { encodeHex } from "@std/encoding/hex";
import { existsSync, walkSync } from "@std/fs";
import { join, relative } from "@std/path";
import { unzipSync } from "fflate";
import { Configuration } from "../_extensions/loimoi/configuration.ts";
import { LearningMaterial } from "../_extensions/loimoi/learning-material.ts";
import { TeacherLinkPages } from "../_extensions/loimoi/teacher-link-pages.ts";

// The output of the pre-render of each example, compared with `tests/expected/<example>/`
// (`deno task update-expected` writes it)

const root = new URL("../", import.meta.url).pathname;
const preRenderScript = join(root, "_extensions/loimoi/pre-render.ts");
const termPapersScript = join(root, "_extensions/loimoi/term-papers.ts");

export const expected = join(root, "tests/expected");

interface Snapshot {
  learningMaterial: string; // folder in the example
  collections: string[];
  termPapers?: string[]; // folders of the years
}

// Example → its learning material and collections; the courses are git-ignored, with their source material outside
// the repository
export const snapshots: Record<string, Snapshot> = {
  "julia-parts": { learningMaterial: "learning-material", collections: ["course", "exercises", "notes", "slides"] },
  "python-flat": { learningMaterial: "learning-material", collections: ["aufgaben"] },
  "r-topics": {
    learningMaterial: "learning-material",
    collections: ["exercises", "theory-slides", "programming-slides", "all-slides"],
    termPapers: ["term-papers/2026"],
  },
  "mathe-b": {
    learningMaterial: "lernpfad",
    collections: ["aufgaben", "r-folien", "r-folien-alle", "statistik-folien", "statistik-skript", "veranstaltung"],
  },
  "nummat": { learningMaterial: "lernpfad", collections: ["aufgaben", "folien", "skript", "veranstaltung"] },
  "numpde": { learningMaterial: "lernpfad", collections: ["aufgaben", "folien", "veranstaltung"] },
};

// Whether the example and its source material are on this machine
export function available(example: string): boolean {
  const folder = learningMaterialFolder(example);
  if (!existsSync(folder)) return false;
  const path = Configuration.read(folder).getOptionalString("source-material");
  return path === undefined || existsSync(join(folder, path));
}

// Runs the pre-render in each collection folder, as Quarto does, then writes the link pages; returns the files of the
// output folder (path relative to the collection folder, without the output folder) and the link pages → content; a
// zip as a folder with its entries
export function preRender(example: string): Record<string, string> {
  const learningMaterial = learningMaterialFolder(example);
  const material = new LearningMaterial(learningMaterial);
  const files: Record<string, string> = {};
  for (const collection of snapshots[example].collections) {
    run(preRenderScript, join(learningMaterial, collection));
    const shelfFolder = material.collection(collection).settings.shelfFolder;
    for (const [path, content] of Object.entries(readFolder(shelfFolder))) {
      files[join(collection, path)] = content;
    }
  }
  for (const year of snapshots[example].termPapers ?? []) {
    run(termPapersScript, join(learningMaterial, year));
    for (const [path, content] of Object.entries(readFolder(join(learningMaterial, year, "c")))) {
      files[join(year, path)] = content;
    }
  }
  new TeacherLinkPages(material).write();
  for (const page of ["links.html", "links-site.html"]) {
    files[page] = Deno.readTextFileSync(join(learningMaterial, page));
  }
  return files;
}

function run(script: string, cwd: string): void {
  const output = new Deno.Command("deno", { args: ["run", "--allow-all", script], cwd }).outputSync();
  if (!output.success) throw new Error(new TextDecoder().decode(output.stderr));
}

function learningMaterialFolder(example: string): string {
  return join(root, "examples", example, snapshots[example].learningMaterial);
}

// Path relative to `folder` → content
export function readFolder(folder: string): Record<string, string> {
  const files: Record<string, string> = {};
  for (const entry of walkSync(folder, { includeDirs: false })) {
    const path = relative(folder, entry.path);
    if (path.endsWith(".zip")) {
      readZip(path, Deno.readFileSync(entry.path), files);
    } else {
      files[path] = content(Deno.readFileSync(entry.path));
    }
  }
  return files;
}

// A zip by its entries, as its bytes change with the time it was made; also a zip inside it. An empty folder as an
// empty file
function readZip(path: string, bytes: Uint8Array, files: Record<string, string>): void {
  for (const [name, inner] of Object.entries(unzipSync(bytes))) {
    const innerPath = join(path, name.replace(/\/$/, ""));
    if (name.endsWith(".zip")) {
      readZip(innerPath, inner, files);
    } else {
      files[innerPath] = content(inner);
    }
  }
}

const utf8 = new TextDecoder("utf-8", { fatal: true });

// The text of a file; a large or binary file (e.g. an image) by its checksum, which keeps the expected files small
function content(bytes: Uint8Array): string {
  const checksum = `SHA-256 ${encodeHex(crypto.subtle.digestSync("SHA-256", new Uint8Array(bytes)))}\n`;
  if (bytes.length > 100_000) return checksum;
  try {
    return utf8.decode(bytes);
  } catch {
    return checksum;
  }
}
