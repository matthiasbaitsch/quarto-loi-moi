import { existsSync } from "jsr:@std/fs@1";
import { dirname, join } from "jsr:@std/path@1";
import { readYaml, Yaml } from "./utilities.ts";

const parts = readYaml(new URL("./config/configuration.yml", import.meta.url).pathname) as Record<string, Yaml>;
const common = parts["common-course-collection"];

export class Configuration {
  private readonly values: Yaml;
  private readonly where: string; // where the values come from, for error messages

  private constructor(base: Yaml, values: Yaml, where: string) {
    const wrong = Object.keys(values).filter((key) => !(key in base));
    if (wrong.length > 0) throw new Error(`Settings not allowed in ${where}: ${wrong.join(", ")}`);
    this.values = { ...base, ...values };
    this.where = where;
  }

  static read(folder: string): Configuration {
    const collectionFile = join(folder, "_collection.yml");
    if (existsSync(collectionFile)) {
      const course = Configuration.read(dirname(folder));
      const base = { ...common, ...parts.collection, ...course.commonValues() };
      return new Configuration(base, readYaml(collectionFile), collectionFile);
    }
    const courseFile = join(folder, "_loimoi.yml");
    return new Configuration({ ...common, ...parts.course }, readYaml(courseFile), courseFile);
  }

  // The value of `key`, `otherwise` if it has none; error if neither
  getString(key: string, otherwise?: string): string {
    const value = this.getOptionalString(key, otherwise);
    if (value === undefined) throw new Error(`No value for ${key} in ${this.where}`);
    return value;
  }

  getOptionalString(key: string, otherwise?: string): string | undefined {
    return this.get(key, otherwise) as string | undefined;
  }

  getNumber(key: string): number {
    return this.get(key) as number;
  }

  getStrings(key: string): string[] {
    return this.get(key) as string[];
  }

  getRecord(key: string): Yaml {
    return this.get(key) as Yaml;
  }

  // A configuration for each entry of `items`, undefined without; an item that is just a path is one building block
  itemConfigurations(): Configuration[] | undefined {
    const items = this.get("items") as (Yaml | string)[] | undefined;
    return items?.map((item) => {
      const values = typeof item === "string" ? { blocks: [item] } : item;
      return new Configuration(parts.item, values, `an item in ${this.where}`);
    });
  }

  // The value of `key`, `otherwise` if it has none
  private get(key: string, otherwise?: unknown): unknown {
    if (!(key in this.values)) throw new Error(`Unknown setting ${key}`);
    return this.values[key] ?? otherwise;
  }

  private commonValues(): Yaml {
    return Object.fromEntries(Object.keys(common).map((key) => [key, this.values[key]]));
  }
}
