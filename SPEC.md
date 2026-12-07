# Specification

## Introduction

Quarto compiles Markdown source files into various target formats. Processing of multiple files is configured on a per-folder basis. However, for a teacher, it is most practical to organize the content of different forms (e.g. notes, exercises) for a course (e.g. calculus) by topic (e.g. sequences, power series). This means that within one source tree, there are files which need to be processed differently. Configuring Quarto to handle this situation is tedious.

The Quarto extension loi-moi (from Vietnamese for 'new path') maps a source material tree organized by topic (the *building blocks*) onto a learning material tree organized by kind of product (the *collections*). Along the way, it can create archives with work files (e.g. C# projects, Positron projects for R) and generate exercise sheets, notebooks (Jupyter, Quarto) and reference solutions from a single source.

Using loi-moi:

1. The teacher
    1. maintains source material in the form of building blocks organized by topic
    1. specifies how loi-moi makes a collection from building blocks
    1. configures Quarto for each collection
1. loi-moi makes the products in the collections
1. Quarto renders the collections into what the students get

Project structure of a fictional math course:

```
source-material/                                     learning-material/
├── 10-convergence/                  folder          ├── _loimoi.yml
│   ├── _about.yml                                   ├── exercises/       collection
│   ├── 10-sequences/                building block  │   ├── _collection.yml
│   │   ├── _about.yml                               │   ├── _quarto.yml
│   │   ├── exercises/               compartment     │   └── …
│   │   │   ├── 10-golden-ratio.qmd                  ├── slides/          collection
│   │   │   ├── 20-fibonacci.qmd                     │   └── …
│   │   │   ├── images/sequence.svg                  └── …
│   │   │   └── src/
│   │   │       ├── fibonacci.jl
│   │   │       └── …
│   │   ├── slides/                  compartment
│   │   │   └── …
│   │   └── …
│   └── 20-series/                   building block
│       └── …
└── 20-functions/                    folder
    ├── _about.yml
    ├── 10-power-series/             building block
    │   └── …
    └── …

          │                                          │
          └──────────────── loi-moi ─────────────────┘
                               ▼

learning-material/
├── exercises/c/
│   ├── 01-convergence-sequences/                                    ┐
│   │   ├── 01-convergence-sequences-exercises.qmd                   │
│   │   ├── 01-convergence-sequences-exercises.zip                   │
│   │   ├── 01-convergence-sequences-exercises-solution-2094a057.qmd │ product
│   │   ├── 01-convergence-sequences-exercises-preview-2094a057.qmd  │
│   │   └── images/sequence.svg                                      ┘
│   ├── 02-convergence-series/                                       ┐ product
│   │   └── …                                                        ⋮
│   └── …
├── slides/c/
│   └── …
└── …

                                │
                             Quarto
                                ▼

__output/exercises/c/
├── 01-convergence-sequences/
│   ├── 01-convergence-sequences-exercises.html
│   └── …
└── …
```

## How loi-moi works

How to make products in a collection from the source material

1. Get the recipe named by this collection
1. Collect a job for each product (source kit and product sheet)
1. Use the recipe to make product k from job k, for k = 1 to N

Remarks:

- The recipe says how to name things; the values come from the product sheet

## Terms

### Source material (crafted by the teacher)

- **Source material** (`source-material/`): folder containing building blocks for one course
- **Building block** (`10-sequences/`): folder for one topic, with one compartment per kind of parts
- **Compartment** (`exercises/`): folder in a building block containing parts of one kind, usable for certain kinds of products
- **Part title** (`part-title`): title shared by several related building blocks, as Quarto's book parts

Remarks:

- Building blocks can be arranged in folders, to keep them in order

### Learning material (provided to the students)

- **Learning material** (`learning-material/`): folder containing collections for one course
- **Collection** (`exercises/`): folder containing products of one kind
- **Shelf** (`c/`): folder in a collection where loi-moi puts the products
- **Product** (`c/01-convergence-sequences/`): folder containing related `.qmd` files and supporting material
- **Work files** (e.g. `…-exercises.zip`): supporting material students work with

### Making products

- **Source kit**: the parts for one product, from the matching compartment of each of its building blocks; provides default values for name and titles
- **Recipe** (`exercises.yml`): parameters and a procedure, the sequence of actions that make a product from its source kit; may include another recipe
- **Action**: performs one specific task
- **Product sheet**: the values for one product (number, name, titles, …), from k, the source kit and the collection; used in recipes and parts as `${…}`
- **Job**: a source kit and its product sheet: everything needed to make one product

## Product types

### Exercises

- **Exercise product:** exercise sheet, work files (e.g. a notebook), reference solution and a preview for the teacher
- **Exercise sheet:** several exercises, plus structuring text
- **Exercise:** a task with a title and text, optionally with solution and scaffold

### Course notes

- **Course notes:** a Quarto book, the collection; each product a chapter, grouped in parts by part title

### All slides

- **All slides:** the slide sets in one document, a Quarto book like course notes; each slide set a chapter

## Source material

Examples for folder layout

```         
flat                    by part                     by subject

source-material/        source-material/            source-material/
├── _templates/         ├── 10-convergence/         ├── theory/
├── 10-sequences/       │   ├── _about.yml          │   ├── sequences/
│   ├── _about.yml      │   ├── 10-sequences/       │   │   ├── exercises/
│   ├── exercises/      │   │   ├── _about.yml      │   │   └── notes/
│   └── slides/         │   │   ├── exercises/      │   └── …
├── 20-series/          │   │   └── notes/          └── programming/
└── …                   │   └── 20-series/              ├── sequences/
                        └── 20-functions/               │   ├── exercises/
                            ├── _about.yml              │   └── slides/
                            └── 10-power-series/        └── …
```

Example for an `_about.yml` file

```yml
part-title: "Convergence"
block-title: "Sequences"
```

Remarks:

- Titles in `_about.yml` (merged along path, optional); its keys `block-title`, `part-title` and `standalone` (`true`: not part of a series, e.g. course slides, only in items that name it), any other key an error
- Building blocks identified by their path in the source material, with numbers (e.g. `10-convergence/10-sequences`)
- Leading numbers stripped in names derived from it (e.g. `${block-path}`: `convergence-sequences`)
- Compartment names in English or German, e.g. `exercises/` or `aufgaben/`
- Folders and files starting with `_` or `.` ignored, also the folders `…_files` and `…_cache` of Quarto and knitr; read only where a recipe names them (e.g. `_notebook/`, `/_templates/…`)
- Folders of a compartment (e.g. `images/`, `data/`) copied into the folder of the product (a zipped notebook contains only the notebook); error if two compartments of the product have a file of the same name that differs. Special folders, not in work files: `src/` (code of the solution, copied) and `zip/<name>/` (extra download, becomes `<name>.zip`)

## Learning material

Examples for folder layout

```         
learning-material/
├── _loimoi.yml             settings for the course (optional)
├── exercises/              collection, compartment by convention
│   ├── _collection.yml     only the recipe
│   ├── _quarto.yml
│   └── c/                  shelf
├── theory-slides/          collection, with configuration
│   ├── _collection.yml
│   ├── _quarto.yml
│   └── c/
├── handout/                Quarto project, not a collection
│   └── _quarto.yml
└── …
```

Example for `learning-material/_loimoi.yml`

```yml
site: https://teacher.github.io/calculus            # defaults to the Git remote
each-item:                                          # patterns for each item, in all collections
  name: "${title-slug}"
```

Example for `learning-material/exercises/_collection.yml`

```yml
recipe: exercises-with-notebook                     # recipe that makes the products
first-number: 1                                     # number of the first product
items:                                              # one item per product
  - 10-convergence/10-sequences                     # one building block, name and titles from it
  - 10-convergence/20-series
  - blocks: [20-functions/10-power-series, 20-functions/20-continuity]
    name: functions-power-series-continuity         # name and titles set
    title: Power series and continuity
    part-title: Functions
```

Remarks:

- Products put on the shelf `c/` (in `.gitignore`)
- A collection is a folder with a `_collection.yml`, which names its recipe
- Settings for the course in `_loimoi.yml`, for a collection in `_collection.yml`; some may be in both, then the collection's value applies (see the appendix)
- Sensible defaults for all settings
- `.qmd` files of a compartment combined in name order, compartments of a product in the given order
- Product `name` used in file names; `title` and `part-title` used in titles
- The patterns for each item (`name`, `base-name`, `folder-name`, `full-title`) under `each-item`, in `_loimoi.yml` or `_collection.yml`, merged key by key; an item overrides each of them for itself

### Quarto configuration

Each collection is a Quarto project of its own type (e.g. `default` for exercises, `book` for course notes), with `_extensions` as a symlink to the extensions folder at the top (Quarto finds extensions only inside the project). Settings shared by collections in a file, e.g. `learning-material/_common.yml`:

```yml
project:
  pre-render: _extensions/loimoi/pre-render.ts
  render:
    - c/**/*.qmd
lang: en
```

`learning-material/exercises/_quarto.yml`:

```yml
project:
  type: default
  output-dir: ../../__output/exercises
metadata-files:
  - ../_common.yml
```

loi-moi uses the collection's Quarto configuration as Quarto resolves it (with `metadata-files`): `lang`, `output-dir`, the project type (`book`: course notes, all slides) and the title of a book (`book: title`).

### Teacher link pages

A program of its own, `_extensions/loimoi/write-teacher-link-pages.ts`, run with the learning material folder (or in it), writes two pages with the links to the products of all collections of the learning material (folders with a `_collection.yml`), not published, in `.gitignore`; e.g. `make write-teacher-link-pages` after rendering:

- `links.html`: links to the local output, to check
- `links-site.html`: links to the published site

A row per product, for a book one link to its `index.html`, labelled with the book's title (otherwise the name of the collection folder).

### Recipes

A recipe is a YAML file with the sequence of actions that make a product from its source kit. Each collection names its recipe in `_collection.yml` and sets the values of its parameters:

```yml
recipe: exercises-with-project
parameters:
  add:
    - /_templates/exercises/_quarto.yml
```

A recipe may include another recipe, as a cookbook refers to a basic recipe, and declare parameters with defaults; `${parameter}` stands for a whole value, lists and maps included:

```yml
include: exercises                               # its actions first

parameters:
  add: []                                        # default

procedure:
  - action: archive
    name: "${base-name}-${exercises}"
    add: "${add}"
```

Remarks:

- Parameters filled in when the recipe is read, the value from `parameters` in `_collection.yml`, otherwise the default; placeholders of the product sheet in their values (e.g. `${name}`) filled in for each product
- A parameter of an included recipe comes along; on the same name, the including recipe's default wins
- Own files (`recipes/`, `words/`) in `_loimoi/`, the first one found upward from the collection folder; an own recipe replaces the built-in one, own words override the built-in ones word by word
- Compartment of each collection from `conventions.yml`, which comes with loi-moi and cannot be replaced (e.g. `aufgaben/` uses the compartments `aufgaben/`)
- Source material folder set with `source-material` in `_loimoi.yml`, otherwise found upward from the learning material folder, named after one of the names in `conventions.yml` (`source-material/` or `bausteine/`); error if there is none, or several in the same folder
- Predefined recipes come with loi-moi; own recipes in `_loimoi/recipes/` override them by name

### Exercises

#### Writing exercises

````markdown
::: {#exr-fibonacci}
## How fast do the ratios converge?

Implement the function `fibonacci_ratios(F)`, …

::: {.lm-scaffold}
```{python}
def fibonacci_ratios(F):
    ...
```
:::

::: {.lm-solution}
```{python}
from src.fibonacci import fibonacci_ratios
```
:::
:::
````

- An exercise is a Quarto div with an id `exr-…` (Quarto's cross-reference prefix, so `@exr-fibonacci` works); its title is the first heading inside
- Several exercises per `.qmd` file are possible; text outside exercises is structuring text for the sheet
- What goes where: see the principle in the appendix, under Actions

#### Products

Example for an exercises collection

```
learning-material/exercises/c/
├── 01-convergence-sequences/                                        product
│   ├── 01-convergence-sequences-exercises.qmd                       exercise sheet
│   ├── 01-convergence-sequences-exercises.zip                       work files
│   ├── 01-convergence-sequences-exercises-solution-2094a057.qmd     reference solution
│   ├── 01-convergence-sequences-exercises-preview-2094a057.qmd      preview for the teacher
│   └── images/sequence.svg                                          folders of the compartments
├── 02-convergence-series/                                           product
│   └── …
└── …
```

Examples for work files

```
exercises-with-notebook (as in numPDE)          exercises-with-project (as in Mathematik B)

01-convergence-sequences-exercises.zip          01-convergence-sequences-exercises.zip
└── 01-convergence-sequences-exercises.ipynb    └── 01-convergence-sequences-exercises/
                                                    ├── convergence-sequences-exercises.code-workspace
                                                    ├── convergence-sequences-exercises.qmd
                                                    ├── _quarto.yml
                                                    └── data/fibonacci.csv
```

#### Recipes

The predefined recipe `exercises.yml`, alone for sheets on paper:

```yml
procedure:
  - action: quarto-file
    name: "${base-name}-${exercises}"
    title: "${exercise-sheet} ${n}"
    subtitle: "${full-title}"
    process: [exercise-sheet]
    teacher-link-pages-label: "${exercise-sheet}"

  - action: quarto-file
    name: "${base-name}-${exercises}-${solution}-${hash}"
    title: "${solutions-to-exercise-sheet} ${n}"
    subtitle: "${full-title}"
    process: [exercise-solution, attach-src, show-markers]
    teacher-link-pages-label: "${solution-label}"

  - action: quarto-file                          # what the teacher writes, scaffold and solution marked
    name: "${base-name}-${exercises}-${preview}-${hash}"
    title: "${exercise-sheet} ${n}"
    subtitle: "${full-title}"
    process: [attach-src, show-markers]
    teacher-link-pages-label: "${preview-label}"
```

`exercises-with-notebook.yml`, the work files a single Jupyter notebook:

```yml
include: exercises

procedure:
  - action: notebook
    name: "${base-name}-${exercises}"
    title: "${exercise-sheet} ${n}"
    process: [exercise-scaffold, replace-code]
    provides: work-files
```

`exercises-with-project.yml`, the work files a folder, e.g. a project:

```yml
include: exercises

parameters:
  add: []                                        # e.g. templates

procedure:
  - action: quarto-file
    name: "${base-name}-${exercises}/${name}-${exercises}"
    title: "${exercise-sheet} ${n}"
    process: [exercise-scaffold, replace-code]

  - action: archive                              # folder deleted after zip
    name: "${base-name}-${exercises}"
    provides: work-files
    add: "${add}"
```

### Slides

The predefined recipe `slides.yml`, one slide set per product; format and subtitle from the collection's Quarto configuration (e.g. `_metadata.yml`):

```yml
parameters:
  links: {}                                      # label → file, with placeholders

procedure:
  - action: quarto-file
    name: "${base-name}"
    title: "${full-title}"
    process: [insert-links-page]
    links: "${links}"
    teacher-link-pages-label: "${slides-label}"
```

E.g. `01-convergence-sequences.qmd`; for slides rendered as PDF, `link-format: pdf`. The `links` stand right after the header, on page 2 of the slides; a link whose file still has a placeholder (no such file for this product) is left out.

`slides-with-notebook.yml`, a notebook for the slides, filled in in class, from the `.qmd` files in the folder `_notebook/` of the compartment (e.g. `slides/_notebook/notebook.qmd`): the scaffold and the final state, e.g. `01-convergence-sequences-slides.zip` and `01-convergence-sequences-slides-solution-2094a057.zip`; nothing for a building block without `_notebook/`:

```yml
include: slides

parameters:
  links:
    "${notebook-label}": "${work-files}"

procedure:
  - action: notebook                             # filled in in class
    from: _notebook
    name: "${base-name}-${slides}"
    title: "${full-title}"
    process: [notebook-scaffold, replace-code]
    provides: work-files

  - action: notebook                             # final state
    from: _notebook
    name: "${base-name}-${slides}-${solution}-${hash}"
    title: "${full-title}"
    process: [notebook-solution, replace-code]
```

### Course notes

The collection is a Quarto book; each product is a chapter, e.g. `c/01-convergence-sequences/01-convergence-sequences.qmd`. The predefined recipe `notes.yml`, the heading with an id for cross-references (e.g. `@sec-sequences`):

```yml
procedure:
  - action: quarto-file
    name: "${base-name}"
    heading: "# ${title} {#sec-${block-folder}}"
```

loi-moi writes the chapters into `c/_chapters.yml`: `index.qmd`, the chapters with one part per part title, the other `.qmd` files of the collection folder in name order (e.g. `references.qmd`). The collection's `_quarto.yml` reads it, and lists `index.qmd` itself (Quarto requires it; it is not repeated):

```yml
project:
  type: book
  output-dir: ../../__output/notes
  pre-render: _extensions/loimoi/pre-render.ts

metadata-files:
  - c/_chapters.yml

book:
  title: Calculus
  chapters:
    - index.qmd
```

### All slides

The collection is a Quarto book as for course notes, its products and compartment as in the collection of the slides (e.g. `compartment: slides`). The predefined recipe `slides-book.yml`, the title as the chapter title, the headings of the slides one level down (a section `#` becomes `##`, a slide `##` becomes `###`), the pauses removed:

```yml
procedure:
  - action: quarto-file
    name: "${base-name}"
    title: "${title}"
    process: [demote-headings, remove-pauses]
```

Speaker notes stay as they are.

## Usage

- `quarto render` in a collection folder makes and renders that collection.
- loi-moi runs before every render, also for a single file or a preview, so nothing is stale.
- The shelf is cleared first.
- An error stops processing with a message naming the file.

## Appendix

### Actions

Keys of every action:

| Key | Meaning | Default |
|---|---|---|
| `action` | which action: `quarto-file`, `notebook` or `archive` | required |
| `name` | file written, relative to the product folder, without extension, with placeholders | required |
| `provides` | placeholder filled with the URL of the file, e.g. `work-files` | – |

`quarto-file` and `notebook` combine the `.qmd` files of the compartments and run the processing steps:

| Key | Meaning | Default |
|---|---|---|
| `title`, `subtitle` | title and subtitle in the header, with placeholders | from the parts |
| `heading` | first line of the text, e.g. the heading of a chapter, with placeholders | none |
| `process` | processing steps, in this order | none |

`quarto-file`: writes a Quarto file; the folders of the compartments are copied next to it.

| Key | Meaning | Default |
|---|---|---|
| `links` | label → file of the links for `insert-links-page`, with placeholders | none |
| `teacher-link-pages-label` | label on the teacher link pages, with placeholders | not on the teacher link pages |

`notebook`: writes a Jupyter notebook, zipped (GitHub Pages serves `.ipynb` as text); skipped for a product without code cells in `from` (e.g. paper-only exercises), its `provides` not set.

| Key | Meaning | Default |
|---|---|---|
| `from` | folder of the compartments to read from (e.g. `_notebook`) | the compartments |

`archive`: copies the files of `add` into the folder `name`, which an earlier action wrote, zips it and deletes the folder.

| Key | Meaning | Default |
|---|---|---|
| `add` | files and folders to add (see below) | none |

Entries of `add`:

- `path`: relative to the compartments of the product, taken from every compartment that has it
- `/path`: relative to the source material folder, for files shared by all products (e.g. `/_templates/…`)
- `path: new-name`: copied under a new name

Processing steps (`process`):

| Step | Does |
|---|---|
| `exercise-sheet` | keeps what belongs on the exercise sheet |
| `exercise-scaffold` | keeps what belongs into the work files |
| `exercise-solution` | keeps what belongs into the solution |
| `notebook-scaffold`, `notebook-solution` | keep what belongs into the scaffold or the final state of a notebook |
| `insert-links-page` | inserts the `links` of the action right after the header, one paragraph `[⬇ label](file){download="file"}` each; a link whose file still has a placeholder left out, nothing inserted without links |
| `remove-pauses` | removes the pauses of slides (a line `. . .`) from the text; code cells untouched |
| `demote-headings` | moves each heading in the text one level down (`#` → `##`), up to level 5; code cells untouched |
| `attach-src` | adds the files of `src/` as code blocks (not executed, with line numbers) in an appendix, headed e.g. `src/truss.py`; not the files with `lm-no-attach` in the first line (e.g. `# lm-no-attach`), such as copies of code from an earlier sheet |
| `show-markers` | marks in HTML what goes into the scaffold, the solution, or both (given code): a colored line on the left with a label |
| `replace-code` | applies the replacements of the built-in `code-replacements.yml` for the language of the cell to the code of executable cells, e.g. for Julia `include("src/` becomes `# includet("src/` (Quarto renders with `include`, students use Revise) |

What the exercise and notebook steps keep:

**Markers:** `.lm-sheet`, `.lm-scaffold`, `.lm-solution` put their content into exactly that document, wherever they are. Unmarked content follows a default:

- **Exercises:** text is for the sheet, code is for the scaffold and the solution, headings in exercises are for all three. Unmarked code is *given code*: students run it but don't write it. In the solution, given code runs but is not shown (`include: false`, unless the cell sets `include` itself).
- **Notebooks:** there is no sheet; text and code are for both, the scaffold and the final state.

Further:

- The setup cell (`#| label: setup`) goes into all documents. It stands at the top level, never inside a div. Setup cells are merged into one, each line once, so they may only contain single-line statements in one language.
- In the scaffold, an exercise with nothing left but headings is dropped; the divs of exercises and of `.lm-scaffold` are left out, only their content stays; in a notebook, the divs of all markers are left out.
- Errors: a setup cell inside a div, a setup cell with a statement over several lines (checked once per product on the `.qmd` files read together, as mistakes seen in practice; other misuse is not checked).

Code in `src/` growing from sheet to sheet: each building block has the code as of its point in the course (e.g. `src/truss.py`), the students extend their own copy from sheet to sheet.

### Properties and their sources

A property belongs to the course (`learning-material/_loimoi.yml`), a collection (`_collection.yml`) or a product.

#### Properties of the course

| Property | Meaning | Set in | Default |
|---|---|---|---|
| `shelf` | folder in each collection for the products | course | `c` |
| `site` | URL of the published site | course | Git; `site-not-set` |
| `source-material` | path of the source material folder, relative to `learning-material/` | course | convention; error |

#### Properties of a collection

| Property | Meaning | Set in | Default |
|---|---|---|---|
| `base-name`, `folder-name` | patterns for the base of the file names and the product folder | `each-item` (course, collection), item | `${folder-name}`, `${nn}-${name}` |
| `compartment` | compartment used in each building block (e.g. `slides`) | collection | convention(folder); error |
| `first-number` | number of the first product | collection | `1` |
| `full-title` | pattern for the full title of the product, e.g. `${title}` to leave out the part title | `each-item` (course, collection), item | `${part-title}: ${title}`, or `${title}` alone |
| `lang` | language of the words (`en`, `de`) | course, collection | Quarto; convention(folder); `en` |
| `link-format` | file type the link pages link to (`html`, `pdf`); a product rendered only in the other one is linked in that | course, collection | `html` |
| `name` | pattern for the name of the product | `each-item` (course, collection), item | `${block-path}` |
| `output-dir` | folder Quarto renders into | Quarto's configuration | the collection folder |
| project type | `book`: course notes or all slides, the chapter list written | Quarto's configuration | `default` |
| `book: title` | title of a book, its label on the teacher link pages | Quarto's configuration | name of the collection folder |
| `parameters` | values of the parameters of the recipe | collection | recipe |
| `items` | the products, one item each: a path (one building block) or `blocks` with keys of its own | collection | from building blocks |
| `recipe` | recipe that makes the products | collection | required |

#### Properties of the product (product sheet)

All properties can be used as placeholders `${…}` in recipes and parts; some are also used by loi-moi itself (`folder-name` for the product folder, `nn` and `full-title` on the link pages).

| Property | Kind | Meaning | Source |
|---|---|---|---|
| `block-folder`, `block-path` | given | last folder and path of the first building block, numbers stripped (`sequences`, `convergence-sequences`) | path of the first building block |
| `n` | given | number of the product (`1`) | position in the list, `first-number` |
| words (`exercises`, …), `site` | given | words in the collection's language (`aufgaben`), URL of the site | collection |
| `base-name`, `folder-name` | computed | base of the file names, product folder (`01-convergence-sequences`); the recipe adds a suffix to `base-name` | patterns `base-name`, `folder-name` |
| `full-title` | computed | full title of the product (`Convergence: Sequences`) | pattern `full-title` |
| `hash` | computed | part of names students can't guess (`2094a057`) | `nn`, `name` |
| `name` | computed | name of the product, part of names (`convergence-sequences`) | pattern `name` |
| `nn` | computed | `${n}` with two digits (`01`) | `n` |
| `part-title`, `title` | computed | titles (`Convergence`, `Sequences`) | item; `part-title`, `block-title` of the first building block (`_about.yml`, merged along the path) |
| `title-slug` | computed | slug of `${full-title}` (`convergence-sequences`) | `full-title` |
| `work-files`, … | recipe | URL of a file the recipe writes, e.g. for a download link | action with `provides` |
