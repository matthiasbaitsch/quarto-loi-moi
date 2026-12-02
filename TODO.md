# TODO

## Next

### 1. Migrate numPDE

- [ ] Course slides of numPDE (`veranstaltung/<name>/`, a folder `zip/<name>/` becomes `<name>.zip`, see ANALYSIS), as numMat's: standalone building blocks in `bausteine/veranstaltung/`, collection `lernpfad/veranstaltung/`.
- [ ] Migrate numPDE: as numMat; also groups by topic in folders, `.lm-` markers, code from `notebook.qmd` into the exercises, `${notebook}` → `${work-files}`, slides with `slides-with-notebook` (`folien/projekt/notebook.qmd` → `folien/_notebook/`); compare `c/` with today's.

### 2. Get ready for Mathe B

- [ ] Slides as a project (Mathe B's R slides): recipe `slides-with-project` (`include: slides`), the slides as `.qmd` with the folders of the compartment in a folder, zipped by `archive` with `add`, linked on the links page (`links`). Files from outside the source material the project needs (extension, `_brand`, `_bcd-setup.R`). Keep in mind: `copyFolders` in `quarto-file-action.ts` decides by `exercise-scaffold` in `process` whether it writes work files (without `src/` and `zip/`). See ANALYSIS.
- [ ] Let loimoi take care of decktape
- [ ] Add download linkt for pdf to slides

### 3. Migrate Mathe B

- [ ] Mathe B to the new names and settings files, as numPDE and numMat.
- [ ] Move from `examples/mathe-b` into the real `lernpfad/aufgaben`; commit loi-moi and the `loimoi` branches of the submodules.

### 4. Clean up tinh

- [ ] Get rid of tinh's exercise part once numMat, numPDE and Mathe B are migrated to loi-moi.

## Later

- [ ] Selection of building blocks by subtree, products in folder order, so no product list is needed (e.g. `folien-r-alle` only the R building blocks of Mathe B; r-topics `theory-slides` and `programming-slides`). Not needed yet: Mathe B, the only course with several subtrees, lists its products by hand.
- [ ] Try to simplify recipes. Parameters stay: filled into each recipe that has the slot, they are clear, and setting them is preferred over writing recipes of one's own.
- [ ] Recipes for all slides; Informatik (C#).
- [ ] Several collections in one render.
- [ ] Version check for copied recipes, if needed.
- [ ] Vendor the imports into the extension, so no network is needed.
- [ ] Validate the project against SPEC at the very beginning of the pre-render (configuration files, keys, values, folders, recipes), instead of checks spread over the code; an error afterwards is a programming error. Needed once loi-moi is used by others.
- [ ] Check for files kept identical on purpose (e.g. `src/` code across building blocks), error if they diverge; as in Informatik (`skripte/duplikate.txt`, pre-commit hook).
- [ ] Render the public examples on GitHub (workflow: pre-render, `quarto render`, tests) and publish them on GitHub Pages.
- [ ] `link-format` (setting of course or collection, `html` or `pdf`: which rendered file the teacher link pages link to, e.g. `pdf` for numMat's `folien`, rendered with Typst) repeats what the collection's Quarto configuration already says: derive it from the format there (HTML formats → `html`, Typst or PDF → `pdf`), as `lang` and `output-dir` are, and drop the setting. Not urgent: the teacher link pages already fall back to the other format if only that one was rendered. Keep in mind: download links in the slides ("slides as PDF" as in Mathe B) also need to know which files exist after rendering.

## Done

- [x] Slim down `CLAUDE.md`: decisions and technical results are now in DESIGN.
- [x] `Configuration` class: `output` and `site` move there from `pre-render.ts` (now `CollectionConfiguration`).
- [x] `loimoi.yml`: selection and order of building blocks, titles, output folder, URL, work-file format and files.
- [x] Work files as `.qmd` in a folder, with data and workspace; names inside the zip file.
- [x] Folder names per ingredient type (`exercises`, `aufgaben`, …) from a YAML file (`conventions.yml`).
- [x] Rewrite the code from SPEC and DESIGN; tests and examples with the new names.
- [x] `pre-render.ts`: runs in the collection folder (`Deno.cwd()`); empty the output folder, then for each product create the basket, compute the placeholders and run the recipe.
- [x] Render the examples.
- [x] Test for the error "Different files with the same name" (images, folders).
- [x] julia-parts: the setup cell `include("src/fibonacci.jl")` also lands in the students' notebook, where it fails until they create the file (now commented out as `# includet`).
- [x] numMat's extra downloads (`zip/<name>/`).
- [x] `make render` target, so nobody has to remember `QUARTO_PYTHON`.
- [x] German words for German courses: file names (`-aufgaben`, `-loesung`), titles ("Aufgabenblatt", "Lösungen zu …") and text added by steps (e.g. "Appendix").
- [x] Snapshot tests: per example the pre-render output in `tests/expected/<example>/` (zips compared by content), `deno task update-expected`; the examples extended until they cover all functionality, each aspect in one example only; invalid input as files in `tests/invalid/` (`QmdDocument.validate`); unit tests only for what neither covers (test code from 727 to 146 lines).
- [x] Performance: each parse started `quarto pandoc` (about 200 ms), 4–5 times per `QuartoFile`. Now one parse per product: `Basket.document()` reads the `.qmd` files together once and validates them, for all actions; `ReplacePlaceholders` replaces in the nodes (`QmdNode.transformText`), `AttachSrc` appends its appendix as text; the rule "setup cell before the first div" dropped (only checkable per file). Snapshot test from about 50 s to 4 s.
- [x] Slides in the public examples: julia-parts one collection `slides`, r-topics `theory-slides` and `programming-slides` (recipe and products in `loimoi.yml`), all revealjs; link pages with several collections, a collection is a folder with a `_quarto.yml` and a recipe in `conventions.yml` or a `loimoi.yml` of its own.
- [x] Simplify `loimoi.yml` for slides, `file-name`: every slides collection needed `file-name: "${nn-name}"`, because the default `${nn-name}-${exercises}` only fit exercises. Now `base-name` (placeholder `${base-name}`), the base of all files of a product, default `${nn-name}` for all recipes; the recipe adds its suffix (`exercises.yml`: `${base-name}-${exercises}`, …; `slides.yml`: `${base-name}`). python-flat's `sheet-${nn}` now gives `sheet-01-aufgaben`.
- [x] Names of products configurable with placeholders: `nn-name` replaced by `folder-name` (setting, default `${nn}-${name}`); `${hash}` from `${nn}-${name}`, independent of `folder-name` and `base-name`; `product-naming` replaced by the setting `name` (default for all products, default `${block-path}`) with the new placeholders `${block-path}`, `${block-folder}`, `${title-slug}`; r-topics slides use `name: "${block-folder}"`, python-flat and the courses `name: "${title-slug}"`. Placeholder tables in SPEC split into configurable globally, configurable in `loimoi.yml` and derived.
- [x] Simplify `loimoi.yml` for slides, `name` and `product-title`: `name` now from `name: "${block-folder}"` (r-topics slides); `product-title` stays in `loimoi.yml` on purpose: with the layout by subject (r-topics, Mathe B) `about.yml` would repeat each title per subject.
- [x] Current extension in the courses (`make update-extension` in numMat, numPDE, Mathe B); `loimoi.yml` with `name: "${title-slug}"`, numMat `folien` without `file-name`; pre-render of all four collections gives the same output paths as before.
- [x] Products name building blocks, not ingredient folders: key `blocks` in `products` with short paths (`10-convergence/10-sequences`, numbers kept); the ingredient folder from the new setting `ingredient-folder`, default from `ingredient-folders` in `conventions.yml` by recipe and collection folder name (r-topics slides set `ingredient-folder: slides`); default products, r-topics, Mathe B's `lernpfad/aufgaben` and the SPEC example with the short paths.
- [x] A Quarto project without a recipe in a public example: r-topics `learning-material/handout/` (`_quarto.yml`, `index.qmd`); the snapshot of the link pages covers that they skip it.
- [x] `isSetup` twice (`qmd-document.ts`, `processing-steps/exercise.ts`): the helpers of `exercise.ts` became methods (`QmdNode`: `isText`, `isDiv`, `isExercise`, `hasClass`, `isExecutable`, `isSetup` as type checks, `false` by default, no `instanceof Qmd…` left outside `qmd-node.ts`; `QmdDiv.withChildren`; `QmdText.headings`, `blankLines`), `tidy` a method of `QmdDocument`; `exercise.ts` removed; unused `QmdDocument.parse` removed.
- [x] Classes: merge `CollectionConfiguration` into `Collection`, rename `ProductConfiguration` to `Product`. Superseded by the new DESIGN: lean `Collection`, entries as plain data, `NamingConventions` fills the `ProductSheet` (code: see "Code names as in DESIGN").
- [x] SPEC introduction: sharpen the core idea. Section "The overall procedure" (recipe, source kit, product sheet), terms reworked, collections "organized by kind of product".
- [x] Code names as in DESIGN "Model of the source material": `BuildingBlockTree` → `SourceMaterial`, `Basket` → `SourceKit`, `kit(paths)`, `compartments`, `blockName()`/`blockTitle()`, `Placeholders` → `ProductSheet`; "ingredient" → "compartment" and `c/` → "shelf" in code and examples (settings `compartment`, `shelf`, `source-material`; `compartments` in `conventions.yml`); example folders `building-blocks/` → `source-material/`; `QmdCodeCell.options()` a method.
- [x] Structure as in DESIGN "Process": lean `Collection` (settings final, all checks), `NamingConventions` fills the `ProductSheet`, `products(collection)` in `utilities.ts` for pre-render and link pages; `CollectionConfiguration` and `ProductConfiguration` removed; recipe read before the shelf is cleared.
- [x] Settings in two files: `learning-material/_loimoi.yml` and `_collection.yml` (marks a collection, may be empty), no merge along the path; `config/settings.yml` groups the settings by file (`course`, `both`, `collection`), a setting in the wrong file is an error; link pages find collections by `_collection.yml`; `about.yml` → `_about.yml`; examples; `tests/invalid/` split into `qmd/` and `settings/` (`collection.test.ts`).
- [x] All own files (`conventions.yml`, `recipes/`, `words/`, `code-replacements.yml`) from the first `_loimoi/` found upward from the collection folder.
- [x] The collection's Quarto configuration resolved by `quarto inspect`: `output-dir` for `renderFolder()`, `lang` from Quarto before `conventions.yml`; in the examples `lang` moved from `_common.yml` into the collections' `_quarto.yml` (python-flat `de`).
- [x] Settings wired up: `LearningMaterial` (the collections), `SettingsResolver` (`courseSettings()`, cached, and `collectionSettings(folder)`), `CourseSettings`, `CollectionSettings` and the class `ProductSettings` in `settings.ts`; `Configuration` reads `_loimoi.yml` and `_collection.yml` against `config/configuration.yml` (keys and defaults, `common-course-collection`, `course`, `collection`, `product`; replaces `settings.yml`), a collection starts from its course, one getter per type; `Conventions` with static lookups, built-in only; `NamingConventions` → `ProductSheetMaker` (`make`); the recipe and the words read by the resolver, `Recipe.read(name, folder, options)`, `run(job, shelfFolder)`; `replace-code` an explicit step in the recipe, `code-replacements.yml` built-in, scoped by language only; `options` → `recipe-options`; `shelf` only for the course (r-topics: in `_loimoi.yml`); an entry's `name` is a pattern; checks of values removed (see Later); SPEC appendix "Properties and their sources" revised, DESIGN in sync.
- [x] Link pages as a program of their own: `_extensions/loimoi/write-teacher-link-pages.ts` with the learning material folder (`make write-teacher-link-pages` for the public examples), no longer written by the pre-render; a render makes only its own collection, an error in another collection does not stop it; the snapshot test writes the link pages once per example (26 s → 19 s). SPEC, DESIGN.
- [x] Teacher link pages link the rendered file: the one in `link-format`, or the other format (`html`, `pdf`) if only that one was rendered; numMat's `veranstaltung` has a Typst and a Reveal.js slide set, `link-format` is set per collection only. Before rendering (snapshot test) as before.
- [x] Speed up rendering with Julia: the Makefile renders with `--execute-daemon 300` and kills the Julia engine before rendering (`quarto call engine julia kill`).
- [x] Invalid: SPEC "Quarto configuration", `lang` in the example `_common.yml`. That values from `metadata-files` override those of a collection's `_quarto.yml` is expected Quarto behaviour, not loi-moi's business; SPEC unchanged.
- [x] STYLEGUIDE: "ingredient" → "compartment".
- [x] Recipes with one list of actions, `procedure`, each entry with the key `action` (`quarto-file` or `archive`) next to its other keys, run in the order of the recipe: `Recipe.read` with a loop, `applies` and `createAction` instead of `entries` per kind; a recipe without `procedure` is an error; SPEC section "The overall procedure" → "How loi-moi works"; predefined recipes `exercises.yml` and `slides.yml`, SPEC; no own recipes in the examples and courses.
- [x] One recipe per collection, modular by `include`: `_collection.yml` names its recipe (`recipe`, required; the recipe conventions gone, the compartment by collection folder stays); a recipe includes another (its actions first) and declares parameters with defaults, set in `_collection.yml` under `parameters` (replaces `options`, `when`, `recipe-options`), `${parameter}` for a whole value, the including recipe's default wins; action `notebook` (zipped `.ipynb`, `from`, skipped without `.qmd` files there) replaces `format` and `zip`, `DocumentAction` shared with `quarto-file`; predefined recipes `exercises`, `exercises-with-notebook`, `exercises-with-project`, `slides` (links page, `insert-links-page`, parameter `links`), `slides-with-notebook` (scaffold and final state from `_notebook/`, steps `notebook-scaffold`, `notebook-solution`; SPEC: marker rule with a default for exercises and for notebooks). Several recipes per collection were tried on the branch `several-recipes` and dropped: the recipe metaphor and the code got blurrier; fragment recipes (`notebook`, `project` combined with `exercises` or `slides`) dropped too: they would consist of parameters only, the full recipes no shorter.
- [x] numMat: MATLAB originals removed from the `skript` compartments (`bilder/orig/`, were copied into the book); the book's expected output under Git.
- [x] Course notes as a book (numMat `skript` first): each product a chapter (a series as for slides, so no `series: false`), `Book extends Collection` for a collection whose Quarto project is a book, chapter list `c/_chapters.yml` for `metadata-files` (`index.qmd`, one part per group title, the other `.qmd` files of the collection folder), recipe `notes` with the key `heading`, one teacher link to the book's `index.html`; julia-parts `notes`, numMat's example `skript`. Not needed so far: a setting `chapters` to override the order.
- [x] Keep each course's `lernpfad/` and its example in loi-moi in sync: Claude does it by hand (CLAUDE.md, Development); automating it (example as a mirror of `unterlagen/` with symlinks, `make diff`/`push`/`pull`) too complicated.
- [x] Template files in extra downloads (numMat's `zip/numerische-mathematik/projekt-*/`): not needed in loi-moi. `add` for `zip/` folders was dropped (only numMat, two folders with three files each): the course checks in the copies, its `pyproject.toml` and `uv.lock` in the root folder are the template, `make update-packages` copies them; `skripte/copy-templates.jl` and `bausteine/_templates/` removed.
- [x] Migrate numMat: `aufgaben`, `folien`, `skript` and `veranstaltung` on loi-moi (`_collection.yml` with `recipe`, `_loimoi.yml`, `lang` in `_common.yml`), all exercises in the new format, the current loi-moi in the course; course slides as standalone building blocks in `bausteine/veranstaltung/`; the course's scripts `make-learning-path.jl` and `copy-templates.jl` removed.
- [x] Solution sheet with executed code (Mathe B): nothing to do, the solution has executable cells and the folders of the compartment (e.g. `daten/`) next to it; checked by rendering Mathe B's sheet 10.
- [x] Solutions: headings inside exercises are shown (old: only title and solution). Decided to keep it: they give the solution its structure (e.g. Mathe B sheet 10); an exercise whose headings stay empty in the solution is fixed in the course (Mathe B sheet 03, in its `todo.md`). Dropping empty headings (as the scaffold drops exercises with headings only) was considered and not done.
