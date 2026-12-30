# Design

How loi-moi does what SPEC describes.

## Overview

The `pre-render` script runs in a collection folder inside `learning-material` and puts the items on the shelf for Quarto. The script

1. gets the recipe from the collection
1. collects a job (source kit and item sheet) for each item of the collection
1. passes each job to the recipe

In order to simplify things, some tools are employed:

- a learning material object provides the collections
- a settings resolver works out the settings (the properties of the course and of each collection) from their sources
- a source material object provides the kits
- an item sheet maker fills the item sheet (name patterns, words in the collection's language)
- a job planner collects the jobs: kits from the source material, item sheets from the item sheet maker

Remarks:

- any error stops execution

## Tools

### Model of the source material

The source material object provides the source kits.

```mermaid
classDiagram
  direction LR
  SourceMaterial "1" --> "*" BuildingBlock
  SourceMaterial ..> SourceKit : creates
  SourceKit "1" --> "*" BuildingBlock
  Folder <|-- BuildingBlock
  class SourceMaterial {
    rootFolder: string
    kit(paths: string[]) SourceKit
    defaultBlocks(subfolder: string) string[]
  }
  class Folder {
    rootFolder: string
    path: string
    absolutePath(path: string) string
    name(options) string
    files(pattern, options) string[]
    folders(pattern, options) string[]
  }
  class BuildingBlock {
    title: string?
    partTitle: string?
    standalone: boolean
  }
  class SourceKit {
    blocks: BuildingBlock[]
    subfolders: Folder[]
    blockName(options) string
    blockTitle() string?
    partTitle() string?
    isEmpty() bool
    document(folder: string) QmdDocument
    files(pattern, options) string[]
    folders(pattern, options) string[]
  }
```

Remarks:

- `SourceKit`: the subfolders for one item; `blockName()`, `blockTitle()`, `partTitle()` are those of the first building block, the collection uses them as defaults for the item sheet; `document(folder)` reads the `.qmd` files of all subfolders (or of their folder `folder`, e.g. `_notebook`) together and validates them once per folder, for all actions of the item
- `BuildingBlock`: title, part title and `standalone` from the `_about.yml` files merged along its path; a key other than these three is an error, so that an old key such as `group-title` is not ignored
- `rootFolder`: absolute path to the source material folder; `Folder` needs it to read from disk and to return paths relative to it
- `name(options)`: derived from file system path, leading numbers stripped, options `full`, `sep`
- `files(pattern, options)`, `folders(pattern, options)`: paths relative to `rootFolder`, option `absolute`

### Quarto document processing

Makes processing Quarto files simple.

#### Model of Quarto document

```mermaid
classDiagram
  direction TD
  QmdDocument "1" --> "*" QmdNode
  QmdNode <|-- QmdText
  QmdNode <|-- QmdDiv
  QmdNode <|-- QmdCodeCell
  QmdDiv "1" --> "*" QmdNode
  class QmdDocument {
    header: Record
    nodes: QmdNode[]
    read(...files: string[])$ QmdDocument
    text() string
    ipynb() string
    write(file: string)
    validate()
    tidy() QmdDocument
    appendNode(node: QmdNode) QmdDocument
    map(f: QmdNode → QmdNode[]) QmdDocument
    forEach(f: QmdNode → void)
    hasCode() boolean
  }
  class QmdNode {
    <<abstract>>
    text() string
    transformText(f: string → string) QmdNode
    map(f: QmdNode → QmdNode[]) QmdNode[]
    forEach(f: QmdNode → void)
    isText() bool
    isDiv() bool
    isExercise() bool
    hasClass(name: string) bool
    isExecutable() bool
    isSetup() bool
  }
  class QmdText {
    lines: string[]
    headings() QmdText
    blankLines() QmdText
  }
  class QmdDiv {
    open: string
    close: string
    id: string
    classes: string[]
    children: QmdNode[]
    withChildren(children: QmdNode[]) QmdDiv
  }
  class QmdCodeCell {
    lines: string[]
    language: string
    executable: boolean
    options() Record
  }
```

Remarks:

- `read(...files)`: headers merged, error if values clash
- `write(file)`: a Quarto file; `ipynb()` the document as a Jupyter notebook, title and subtitle as a heading cell, the rest of the header dropped, code cells without their `#|` lines
- `map(f)`: each node replaced by `f(node)` (none, itself, or several); a `QmdDiv` maps its children first
- `transformText(f)`: a new node with `f` applied to each line of text; a `QmdDiv` only to its children (its opening line holds fixed things); a `QmdCodeCell` unchanged, as its code may use `${…}` itself (shell, JavaScript)
- `options()`: read from the `#|` lines when asked, so they always match the lines
- `isText()` … `isSetup()`: type checks (`this is QmdText`, …), `false` in `QmdNode`, overridden where true; after a check TypeScript knows the subclass, so no `instanceof Qmd…` outside `qmd-node.ts`; an exercise is a div with an id `exr-…`, a setup cell has the label `setup`
- `tidy()`: removing parts leaves blank lines behind: neighbouring texts joined, runs of blank lines reduced to one, none at the start, none before the end of a div
- `headings()`: text in an exercise reduced to its headings, blank lines kept

#### Processing steps

```mermaid
classDiagram
  direction TD
  Pipeline "1" --> "*" ProcessingStep
  ProcessingStep <|-- ReplacePlaceholders
  ProcessingStep <|-- MergeSetupCells
  ProcessingStep <|-- ExerciseSheet
  ProcessingStep <|-- ExerciseScaffold
  ProcessingStep <|-- ExerciseSolution
  ProcessingStep <|-- AttachSrc
  ProcessingStep <|-- NotebookVersion
  ProcessingStep <|-- InsertLinksPage
  ProcessingStep <|-- ShowMarkers
  ProcessingStep <|-- DemoteHeadings
  ProcessingStep <|-- RemovePauses
  ProcessingStep <|-- ReplaceCode
  ReplaceCode "1" --> "*" CodeReplacement
  class Pipeline {
    steps: ProcessingStep[]
    context: StepContext
    addStep(step: ProcessingStep)
    addStep(name: string)
    run(doc: QmdDocument) QmdDocument
  }
  class ProcessingStep {
    <<interface>>
    run(doc: QmdDocument) QmdDocument
  }
  class ReplacePlaceholders {
    values: Record
  }
  class AttachSrc {
    heading: string
    files: string[]
  }
  class NotebookVersion {
    marker: string
  }
  class InsertLinksPage {
    links: Record
  }
  class ReplaceCode {
    replacements: CodeReplacement[]
  }
  class CodeReplacement {
    languages: string[]?
    replace: string
    with: string
    applies(language: string) boolean
    apply(line: string) string
  }
```

Remarks:

- `ReplacePlaceholders`: fills in the values of the item sheet (`values`), also in the header
- `AttachSrc` puts the files of `src/` into an appendix of the document, as code blocks (not executed)
- `ExerciseScaffold`: the text of an exercise split into single lines, so that for each heading the nodes up to the next heading of the same or a higher level tell whether it stays; `tidy` joins the lines again
- `NotebookVersion`: the steps `notebook-scaffold` and `notebook-solution`, the marker rule alone: the content of the divs with `marker` (`lm-scaffold` or `lm-solution`) without the div, the divs with another marker removed, everything else kept
- `DemoteHeadings`: each heading one level down, through `transformText`, so code cells stay untouched; `RemovePauses`: the lines `. . .` removed from the text nodes, also in divs
- `InsertLinksPage` gets the `links` of the `QuartoFileAction`, placeholders filled in; a link whose file still has `${` is left out
- `Pipeline`: steps added by their name are created with what they need from its context (`StepContext`: the files of `src/`, the heading of the appendix, the links)
- `ReplaceCode` (`replace-code` in `process`) reads the built-in `code-replacements.yml` in its constructor, not replaceable

## Process

The `pre-render` script, as in the Overview:

1. `learningMaterial = new LearningMaterial(learningMaterialFolder)`, `collection = learningMaterial.collection(name)`: the settings of the course and the collection resolved, a `Book` if the collection's Quarto project is a book
1. `collection.make()`: `jobs = new JobPlanner(collection).jobs()`, an empty shelf, for each job `recipe.run(job)` in the folder of the item on the shelf; a `Book` then writes its chapters

The `post-render` script makes the PDFs of reveal.js slides, after Quarto has rendered the whole collection: `new PdfMaker(collection).make()`, the collection as in the `pre-render` script.

The link pages are written by a program of their own, `write-teacher-link-pages.ts`: `new TeacherLinkPages(new LearningMaterial(folder)).write()`.

### Learning material, collection and settings

```mermaid
classDiagram
  direction TD
  LearningMaterial --> SettingsResolver
  LearningMaterial ..> Collection : creates
  Collection --> CollectionSettings
  CollectionSettings "1" --> "*" ItemSettings
  SettingsResolver --> CourseSettings
  SettingsResolver ..> Configuration : reads
  SettingsResolver ..> Conventions : uses
  SettingsResolver ..> CollectionSettings : resolves
  ItemSettings ..> Configuration : reads
  class LearningMaterial {
    folder: string
    resolver: SettingsResolver
    collection(name: string) Collection
    collections() Collection[]
  }
  class SettingsResolver {
    learningMaterialFolder: string
    courseSettings() CourseSettings
    collectionSettings(folder: string) CollectionSettings
  }
  class Configuration {
    read(folder: string)$ Configuration
    getString(key: string, otherwise: string?) string
    getOptionalString(key: string, otherwise: string?) string?
    getNumber(key: string) number
    getStrings(key: string) string[]
    getRecord(key: string) Record
    eachItem() Configuration
    itemConfigurations() Configuration[]?
  }
  class Conventions {
    subfolderName(collectionName)$ string?
    lang(collectionName)$ string?
    sourceMaterialNames()$ string[]
  }
  class CourseSettings {
    <<interface>>
    shelfName: string
    site: string?
    sourceMaterialFolder: string
  }
  class CollectionSettings {
    <<interface>>
    baseNamePattern: string
    book: boolean
    bookTitle: string
    firstNumber: number
    folderNamePattern: string
    fullTitlePattern: string?
    items: ItemSettings[]?
    linkFormat: string
    namePattern: string
    outputFolder: string
    outputUrl: string?
    recipe: Recipe
    shelfFolder: string
    shelfUrl: string?
    site: string
    sourceMaterialFolder: string
    subfolderName: string
    words: Record
  }
  class ItemSettings {
    baseName: string?
    blocks: string[]
    folderName: string?
    fullTitle: string?
    name: string?
    partTitle: string?
    title: string?
    constructor(configuration: Configuration)
  }
  class Collection {
    folder: string
    settings: CollectionSettings
    make()
    outputFile(file: string) string
  }
```

Remarks:

- `SettingsResolver`: the only class that knows the sources: `_collection.yml`, `learning-material/_loimoi.yml`, the conventions, the resolved Quarto configuration (`lang`, `output-dir`, the project type for `book`, `book: title` for `bookTitle`), the Git remote (`site`), the defaults; the configuration files through `Configuration`. It also has the recipe (`Recipe.read`) and the words in the collection's language read, and provides the `Recipe` and `words`. These files are built in, in `_extensions/loimoi/config/`; own ones in the first `_loimoi/` upward from the collection folder replace them (`configFile` in `utilities.ts`), own words override the built-in ones word by word. For each setting the first value in the order of the tables in SPEC: `getString(key, otherwise)` with the default from another source as `otherwise`. `courseSettings()`: resolved when first needed, then kept; `collectionSettings(folder)` uses them for the course's values. Called with a folder that isn't a collection is a programming error, not checked. Values are not checked (a TODO: validate the project at the beginning of the pre-render); only the keys (by `Configuration`) and the source material folder.
- `Configuration`: each key allowed in a configuration file with its value from the file, otherwise its default; keys and defaults from the built-in `config/configuration.yml` (not replaceable), a key not allowed is an error. `read(folder)`: the collection's configuration if the folder has a `_collection.yml`, starting from the course's values for the common keys, otherwise the course's (`_loimoi.yml`). One getter per type, the type in the name instead of a cast at the call; `getString` is an error without a value. `eachItem()`: the patterns for each item as a configuration of their own, `each-item` of the course and the collection merged key by key. `itemConfigurations()`: one configuration for each item of `items`.
- `ItemSettings`: a class, made from an item's `Configuration` (an item that is just a path becomes `blocks: [path]`); `SettingsResolver.itemSettings` makes them for all items.
- `Conventions`: what loi-moi infers from folder names, one static method per lookup; the built-in `conventions.yml` read once when the class is loaded, not replaceable.
- `CourseSettings`: `site` undefined if neither set nor a GitHub remote.
- `CollectionSettings`: everything that applies to the collection, the course's settings included (`shelfFolder` from the collection folder and `shelf`); every value final. `outputUrl` and `shelfUrl`: the output folder and the shelf in it on the site, undefined without `site` or `output-dir`; `site` is `site-not-set` if missing, for the placeholder. `items`: missing if `_collection.yml` has none; each an `ItemSettings`.
- `settings.ts`: the settings of course, collection and item.
- `LearningMaterial`: one resolver for all its collections; `collection(name)`: a `Book` if the collection's Quarto project is a book (`settings.book`), otherwise a `Collection`; `collections()`: the folders with a `_collection.yml`, in name order.
- `Collection`: works with the values it gets, resolves nothing; `make()`: the jobs from the `JobPlanner`, an empty shelf, the recipe run for each job. `outputFile(file)`: where Quarto puts what it renders from a file of the collection, for `PdfMaker` and `TeacherLinkPages`.

### Job planner and item sheet maker

```mermaid
classDiagram
  direction TD
  JobPlanner --> Collection
  JobPlanner --> SourceMaterial
  JobPlanner --> ItemSheetMaker
  JobPlanner ..> Job : creates
  class JobPlanner {
    collection: Collection
    sourceMaterial: SourceMaterial
    sheetMaker: ItemSheetMaker
    constructor(collection: Collection)
    jobs() Job[]
  }
  class ItemSheetMaker {
    settings: CollectionSettings
    make(k, kit, item) Record
  }
  class Job {
    <<interface>>
    kit: SourceKit
    sheet: Record
    folder: ItemFolder
  }
```

Remarks:

- `JobPlanner`: step 2 of "How loi-moi works" in SPEC; the collection says which building blocks, the source material makes the kits, the item sheet maker the item sheets. `jobs()` returns a job for each item, without items one per block of `sourceMaterial.defaultBlocks(subfolder)`, numbered from `first-number`; its `folder` (`shelfFolder` plus `${folder-name}`, the URL `shelfUrl` plus `${folder-name}`) only named, the recipe creates it.
- `ItemSheetMaker`: the words in the collection's language, the title pattern and the name patterns. `make` fills in this order: `n`, `nn`, words, `block-path`, `block-folder`, `title` and `part-title` (from the item's settings, otherwise from the kit), `full-title` (from its pattern, otherwise both titles), `title-slug` (from `full-title`), `name`, `hash` (from `nn` and `name`), `folder-name`, `base-name`, `site`. The patterns (`full-title`, `name`, `folder-name`, `base-name`) from the item's settings, otherwise from `each-item`.
- The item sheet: a plain `Record<string, string>` (placeholder → value), no type of its own, as it would check nothing; the recipe adds the provided placeholders and passes it to the actions and `ReplacePlaceholders`.

### Recipe and Action classes

```mermaid
classDiagram
  direction TD
  Recipe "1" --> "*" Action
  Action <|-- DocumentAction
  DocumentAction <|-- QuartoFileAction
  DocumentAction <|-- NotebookAction
  Action <|-- ArchiveAction
  Action <|-- ZipFoldersAction
  Action ..> ItemFolder : writes into
  class Recipe {
    procedure: Action[]
    read(name: string, folder: string, parameters: Record)$ Recipe
    run(job: Job)
    pdfActions() QuartoFileAction[]
  }
  class Action {
    <<abstract>>
    -providesKey: string?
    files(kit: SourceKit, sheet: Record) string[]
    providedPlaceholder(kit: SourceKit, sheet: Record) Record
    run(kit: SourceKit, sheet: Record, folder: ItemFolder)
  }
  class DocumentAction {
    <<abstract>>
    name: string
    title: string?
    subtitle: string?
    heading: string?
    process: string[]
    document(source: QmdDocument, kit: SourceKit, sheet: Record, links: Record) QmdDocument
  }
  class QuartoFileAction {
    links: Record
    pdf: boolean
    teacherLinkPagesLabel: string?
  }
  class NotebookAction {
    from: string
  }
  class ArchiveAction {
    name: string
    add: Record[]
  }
  class ZipFoldersAction {
    from: string
  }
  class ItemFolder {
    folder: string
    url: string?
    path(path: string) string
    sub(path: string) ItemFolder
    copy(source: string, path: string)
    write(content: bytes, path: string)
    zip(files: Record, path: string)
    zipFolder(path: string)
  }
```

Remarks:

- `DocumentAction.document`: the source document with the placeholders filled in, the setup cells merged, the steps of `process` run, title and subtitle set, `heading` as the first line; for `QuartoFileAction` from `kit.document()`, for `NotebookAction` from `kit.document(from)`
- `QuartoFileAction` copies the folders `copy-folders` of the subfolders next to the written file (from `SettingsResolver` through `Recipe.read` and `createAction`), and the special folder `src/`, not into work files; inside them without names starting with `_` or `.`, `…_files` and `…_cache`, following symlinks under the link's name (`studentFiles()` in `utilities.ts`); an `ArchiveAction` copies folders in `add` the same way
- `QuartoFileAction` copies the files referenced in the document (e.g. `images/a.svg` to `c/01-convergence-sequences/images/a.svg`)
- `QuartoFileAction` makes relative links to zips absolute with the `url` of the item folder (also in a Quarto file in a project folder, which is only in the zip), after the steps of `process` (so also the links of `insert-links-page`), only in text, not in code cells; nothing without `url`
- `QuartoFileAction` with `pdf` adds the link to the PDF to its `links` and makes it absolute like those to zips; it doesn't make the PDF, as there is no HTML yet
- `NotebookAction` writes only the zipped notebook, no folders; nothing for a kit without code cells in `from`
- An action with nothing to do for a kit does nothing: `files()` empty, `run()` without effect; no separate check
- `Action.files()`: the files the action writes, relative to the item folder, known before it runs (from kit and item sheet); not the files copied next to them (images, `copy-folders`), and also a file a later action removes (a Quarto file in a folder that `archive` zips)
- `Action.providedPlaceholder()`: a record with the placeholder of `provides` (private `providesKey`) and the file of `files()` as its value; empty without `provides` or without a file. An action either provides a placeholder and writes at most one file, or it writes any number of files and provides nothing: `ZipFoldersAction` rejects `provides` when the recipe is read
- `DocumentAction` and `ArchiveAction` write one file, named by `name`; `ZipFoldersAction` writes one zip per folder in `from`, named after the folder (the zips of `zip/` belonged to `QuartoFileAction` before, written once per Quarto file, also into a project of `slides-with-project`)
- `ItemFolder`: all writing into the folder of the item; error if a file of the same name differs (possible when an item has several building blocks); `ArchiveAction` zips a folder an earlier action filled. `url`: the folder on the published site, undefined without `site`
- `Recipe.read`: the recipe by name, found with `configFile` from the collection folder (own recipes first); the actions of an included recipe first, its parameters along with the recipe's own (the including recipe's default wins); a value that is exactly `${parameter}` replaced by the value from `parameters`, otherwise by the default, also in lists and maps. `Recipe.run`: creates the folder of the job, adds `providedPlaceholder()` of every action to the item sheet, runs them in order in that folder

### Book

```mermaid
classDiagram
  direction LR
  Collection <|-- Book
  class Book {
    make()
    chapters() Chapter[]
  }
```

Remarks:

- A collection whose Quarto project is a book; each item a chapter
- `make()`: the collection's, then the chapters as `_chapters.yml` on the shelf, read by the collection's `_quarto.yml` through `metadata-files`; Quarto reads it after the pre-render
- `chapters()`: Quarto's `book: chapters:`, paths relative to the collection folder: `index.qmd`, the files of the `QuartoFileAction`s of each item (`files()`), consecutive items with the same `part-title` in one part, then the other `.qmd` files of the collection folder in name order

### PDFs of slides

```mermaid
classDiagram
  direction LR
  PdfMaker --> Collection
  class PdfMaker {
    collection: Collection
    make()
  }
```

Remarks:

- The files of the actions with `pdf` (`recipe.pdfActions()`) for each job, as HTML in the output folder; a file that doesn't exist is left out, e.g. when Quarto renders the slides as PDF itself (Typst)
- decktape runs for several slide sets at a time, half as many as the machine has cores; the first error stops the render
- The size comes from the HTML file: Quarto writes `width` and `height` of the format into it, decktape doesn't read them
- `SettingsResolver` checks that the Quarto configuration has the `post-render` script if the recipe has an action with `pdf`; otherwise the slides would link to a PDF that is never made

### Teacher link pages

```mermaid
classDiagram
  direction LR
  TeacherLinkPages --> LearningMaterial
  class TeacherLinkPages {
    learningMaterial: LearningMaterial
    localPage() string
    sitePage() string
    write()
  }
```

Remarks:

- Written by `write-teacher-link-pages.ts`, not by the pre-render: a render makes only its own collection, an error in another collection does not stop it
- Collections from `learningMaterial.collections()`, the items of each from `new JobPlanner(collection).jobs()`
- Per item: the actions of the recipe with a `teacher-link-pages-label` (filled from the item sheet), the path from `files()` in `c/${folder-name}/`, `.qmd` becomes the extension of `link-format`, or the other one (`.html`, `.pdf`) if only that file was rendered (e.g. numMat's course slides, one Typst, one Reveal.js)
- A book: one link to `index.html` in the output folder, labelled with `bookTitle`
- Where Quarto renders the shelf: `outputFolder` of the collection's settings; `links.html` links relative to it, `links-site.html` uses `outputUrl`

### Term papers

The script `term-papers.ts`, run by Quarto as `pre-render` in the folder of a year, does it all: it fills each topic into the template as text, copies the images and writes the two lists of all topics. It uses `splitHeader` and `readYaml`, otherwise nothing of the rest.

## Decisions

- **Pandoc finds the structure, loi-moi cuts the original text.** Cells stay exactly as written; `pandoc.write` would turn ` ```{julia} ` into a plain code block.
- **Everything before Quarto, no filter.** A filter runs per document, loi-moi needs the whole collection.
- **Names from folders, not from `_about.yml`.** Renaming a folder is deliberate, retyping a title is not.
- **No project type.** A Quarto project has one type, collections need different ones (`book` for course notes); so `_quarto.yml` names the pre-render script, shared settings via `metadata-files`. Quarto requires an extension to contribute something: loi-moi contributes the metadata `loimoi: true`.
- **Code runs on copies.** The folders `copy-folders` of the subfolders (default `data`, `daten`, `scripts`, `skripte`, `notizen`) are copied into the folder of the item on the shelf, so code reading `data/…` runs there as in the work files; no working directory changed per language (as in the prototype).
- **Copied by whitelist.** Only the images a document references and the folders named in `copy-folders`; before, every folder except those starting with `_`, so originals and design files needed `_orig/`, `_source/`, and images of solutions landed in the work files unless they were in a `_` folder.
- **Settings resolved in one place.** `SettingsResolver` follows the usual layered configuration (sources in a fixed order, the first value wins, then typed and checked), without a generic framework: about a dozen settings, and some defaults depend on other values.
- **Steps only change content.** How a document is written (Quarto file, zipped notebook) is an action (`QuartoFileAction`, `NotebookAction`), not a step.
- **`zip-folders` separate from `archive`.** `archive` zips one folder that earlier actions filled on the shelf, plus `add`, under one name from the recipe; `zip-folders` zips folders of the source material as they are, one zip each, named after the folder. One action with two modes (`from` vs. `name` and `add`) would be harder to read.
- **A download is a relative link to a zip.** All downloads are zips (`notebook`, `archive`, `zip-folders`), so `QuartoFileAction` needs no list of the files of the other actions; a zip copied with `copy-folders` gets an absolute link too, rightly, as it is not next to a downloaded PDF either.
- **The published folder comes from `output-dir`.** Its first folder after the `../` is the one published at `site`. A setting of its own would repeat `output-dir` and could contradict it; a fixed name (`__output`) would take the choice from the course.
- **Downloads copied by `project: resources`, not listed in the Quarto files.** Quarto doesn't copy a file behind an absolute link. One line in the Quarto configuration, next to `render`, covers all items and formats; `resources` in the header of each Quarto file would repeat every link and works only for HTML.
- **PDFs of slides only with the whole collection.** Quarto starts the post-render script also for a single file and in a preview, at every save; `QUARTO_PROJECT_RENDER_ALL`, set by Quarto only when it renders the whole project, tells the difference. The only environment variable loi-moi reads; a Quarto profile for authoring would be one more thing to know.
- **Jupyter notebooks written as JSON, not with `quarto convert`.** `quarto convert` needs a Jupyter kernel for the language installed on the machine (Julia and R run with other engines in Quarto) and has no option to set it; without one, code cells end up as text.
- **Term papers with a script of their own.** They have neither building blocks nor solutions or work files. Made with recipes, they would need a second kind of source kit, lists in the item sheet and nested collections, for what is only a template filled in.

## Development

- One file per class, named after the class (`qmd-document.ts`); a free function in the file of its only user, in `utilities.ts` only if used in several files
- Names for paths: `…Folder`, `…File` absolute (`shelfFolder`); `path`, `…Path` relative to a base folder named in the class or a comment (`Folder.path`); `…Name` only the last part (`collectionFolderName`); always "folder", not "dir"
- Tests: the pre-render output of each example compared with `tests/expected/<example>/` (zips by content), the examples covering all functionality, each aspect in one example only; invalid input in `tests/invalid/`; few unit tests
- `deno task test`, `deno task check`, `deno task update-expected`, `make examples`
- Simple; comments sparingly, only where the code doesn't say it; no `continue`/`break`; no environment variables (except the one from Quarto, see Decisions)
