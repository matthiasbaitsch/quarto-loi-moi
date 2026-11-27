// Quarto runs this in the collection folder, before rendering

import { dirname } from "jsr:@std/path@1";
import { Collection } from "./collection.ts";
import { JobPlanner } from "./job-planner.ts";
import { LinkPages } from "./link-pages.ts";

const collection = new Collection(Deno.cwd());
const recipe = collection.recipe();
collection.prepareShelf();

for (const job of new JobPlanner(collection).jobs()) recipe.run(job);

new LinkPages(dirname(collection.folder)).write();
