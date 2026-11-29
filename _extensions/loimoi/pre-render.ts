// Quarto runs this in the collection folder, before rendering

import { basename, dirname } from "jsr:@std/path@1";
import { JobPlanner } from "./job-planner.ts";
import { LearningMaterial } from "./learning-material.ts";
import { LinkPages } from "./link-pages.ts";

const learningMaterial = new LearningMaterial(dirname(Deno.cwd()));
const collection = learningMaterial.collection(basename(Deno.cwd()));
const recipe = collection.settings.recipe;

collection.prepareShelf();
for (const job of new JobPlanner(collection).jobs()) recipe.run(job, collection.settings.shelfFolder);

new LinkPages(learningMaterial).write();
