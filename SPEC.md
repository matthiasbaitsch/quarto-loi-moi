# Specification

## Introduction

Quarto compiles Markdown source files into various target formats. Processing of multiple files is configured on a per-folder basis. However, for a teacher, it is most practical to organize the content of different forms (e.g. notes, exercises) for a course (e.g. calculus) by topic (e.g. sequences, power series). This means that within one source tree, there are files which need to be processed differently. Configuring Quarto to handle this situation is tedious.

The Quarto extension loi-moi (from Vietnamese for 'new path') maps a source material tree organized by topic (the *building blocks*) onto a learning material tree organized by kind of item (the *collections*). Along the way, it can create archives with work files (e.g. C# projects, Positron projects for R) and generate exercise sheets, notebooks (Jupyter, Quarto) and reference solutions from a single source.

Using loi-moi:

1. The teacher
    1. maintains source material in the form of building blocks organized by topic
    1. specifies how loi-moi makes a collection from building blocks
    1. configures Quarto for each collection
1. loi-moi makes the items in the collections
1. Quarto renders the collections into what the students get

Project structure of a fictional math course:

```
source-material/                                     learning-material/
├── 10-convergence/                  folder          ├── _loimoi.yml
│   ├── _about.yml                                   ├── exercises/       collection
│   ├── 10-sequences/                building block  │   ├── _collection.yml
│   │   ├── _about.yml                               │   ├── _quarto.yml
│   │   ├── exercises/               subfolder       │   └── …
│   │   │   ├── 10-golden-ratio.qmd                  ├── slides/          collection
│   │   │   ├── 20-fibonacci.qmd                     │   └── …
│   │   │   ├── images/sequence.svg                  └── …
│   │   │   └── src/
│   │   │       ├── fibonacci.jl
│   │   │       └── …
│   │   ├── slides/                  subfolder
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
│   │   ├── 01-convergence-sequences-exercises-solution-2094a057.qmd │ item
│   │   ├── 01-convergence-sequences-exercises-preview-2094a057.qmd  │
│   │   └── images/sequence.svg                                      ┘
│   ├── 02-convergence-series/                                       ┐ item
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

How to make items in a collection from the source material

1. Get the recipe named by this collection
1. Collect a job for each item (source kit and item sheet)
1. Use the recipe to make item k from job k, for k = 1 to N

Remarks:

- The recipe says how to name things; the values come from the item sheet

## Terms

### Source material (crafted by the teacher)

- **Source material** (`source-material/`): folder containing building blocks for one course
- **Building block** (`10-sequences/`): folder for one topic, with one subfolder per kind of parts
- **Subfolder** (`exercises/`): folder in a building block containing parts of one kind, usable for certain kinds of items
- **Part title** (`part-title`): title shared by several related building blocks, as Quarto's book parts

Remarks:

- Building blocks can be arranged in folders, to keep them in order

### Learning material (provided to the students)

- **Learning material** (`learning-material/`): folder containing collections for one course
- **Collection** (`exercises/`): folder containing items of one kind
- **Shelf** (`c/`): folder in a collection where loi-moi puts the items
- **Item** (`c/01-convergence-sequences/`): what loi-moi makes for one entry of `items`, a folder containing related `.qmd` files and supporting material
- **Work files** (e.g. `…-exercises.zip`): supporting material students work with

### Making items

- **Source kit**: the parts for one item, from the matching subfolder of each of its building blocks; provides default values for name and titles
- **Recipe** (`exercises.yml`): parameters and a procedure, the sequence of actions that make an item from its source kit; may include another recipe
- **Action**: performs one specific task
- **Item sheet**: the values for one item (number, name, titles, …), from k, the source kit and the collection; used in recipes and parts as `${…}`
- **Job**: a source kit and its item sheet: everything needed to make one item

## Item types

### Exercises

- **Exercise item:** exercise sheet, work files (e.g. a notebook), reference solution and a preview for the teacher
- **Exercise sheet:** several exercises, plus structuring text
- **Exercise:** a task with a title and text, optionally with solution and scaffold

### Course notes

- **Course notes:** a Quarto book, the collection; each item a chapter, grouped in parts by part title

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
- Subfolder names in English or German, e.g. `exercises/` or `aufgaben/`
- Folders and files starting with `_` or `.` ignored, also the folders `…_files` and `…_cache` of Quarto and knitr; read only where a recipe names them (e.g. `_notebook/`, `/_templates/…`)
- Copied next to each written Quarto file (a zipped notebook contains only the notebook); other folders are not copied (e.g. originals of images, design files):
  - the images the document references (`![](…)`), from wherever they lie in the subfolders; each document its own, so images of solutions stay out of the work files
  - the folders named in `copy-folders` (default `data`, `daten`, `scripts`, `skripte`: what code reads; `notizen`: handwritten notes shown on slides), also into the work files; inside them, names starting with `_` or `.` left out
  - the special folder `src/` (code of the solution), not into the work files
- A folder `zip/<name>/` in a subfolder is an extra download (e.g. a folder structure to set up, a file for another program): the action `zip-folders` makes it `<name>.zip` in the item folder
- A symlink followed, its content copied under the link's name (e.g. `folien/daten → ../skript/daten`, slides using the data of the notes); error if two subfolders of the item have a file of the same name that differs
- A file referenced in another way (e.g. Typst `image("…")`, `background-image`, a link to a PDF) needs its folder in `copy-folders`

## Learning material

Examples for folder layout

```         
learning-material/
├── _loimoi.yml             settings for the course (optional)
├── exercises/              collection, subfolder by convention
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
recipe: exercises-with-notebook                     # recipe that makes the items
first-number: 1                                     # number of the first item
items:                                              # the items, in order
  - 10-convergence/10-sequences                     # one building block, name and titles from it
  - 10-convergence/20-series
  - blocks: [20-functions/10-power-series, 20-functions/20-continuity]
    name: functions-power-series-continuity         # name and titles set
    title: Power series and continuity
    part-title: Functions
```

Remarks:

- Items put on the shelf `c/` (in `.gitignore`)
- A collection is a folder with a `_collection.yml`, which names its recipe
- Settings for the course in `_loimoi.yml`, for a collection in `_collection.yml`; some may be in both, then the collection's value applies (see the appendix)
- Sensible defaults for all settings
- `.qmd` files of a subfolder combined in name order, subfolders of an item in the given order
- Item `name` used in file names; `title` and `part-title` used in titles
- The patterns for each item (`name`, `base-name`, `folder-name`, `full-title`) under `each-item`, in `_loimoi.yml` or `_collection.yml`, merged key by key; an item overrides each of them for itself

### Quarto configuration

Each collection is a Quarto project of its own type (e.g. `default` for exercises, `book` for course notes), with `_extensions` as a symlink to the extensions folder at the top (Quarto finds extensions only inside the project). Settings shared by collections in a file, e.g. `learning-material/_common.yml`:

```yml
project:
  pre-render: _extensions/loimoi/pre-render.ts
  post-render: _extensions/loimoi/post-render.ts # PDFs of slides, see "PDF of reveal.js slides"
  render:
    - c/**/*.qmd
  resources: # the downloads, see "Download links"
    - c/**/*.zip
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

A program of its own, `_extensions/loimoi/write-teacher-link-pages.ts`, run with the learning material folder (or in it), writes two pages with the links to the items of all collections of the learning material (folders with a `_collection.yml`), not published, in `.gitignore`; e.g. `make write-teacher-link-pages` after rendering:

- `links.html`: links to the local output, to check
- `links-site.html`: links to the published site

A row per item, for a book one link to its `index.html`, labelled with the book's title (otherwise the name of the collection folder).

### Recipes

A recipe is a YAML file with the sequence of actions that make an item from its source kit. Each collection names its recipe in `_collection.yml` and sets the values of its parameters:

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

- Parameters filled in when the recipe is read, the value from `parameters` in `_collection.yml`, otherwise the default; placeholders of the item sheet in their values (e.g. `${name}`) filled in for each item
- A parameter of an included recipe comes along; on the same name, the including recipe's default wins
- Own files (`recipes/`, `words/`) in `_loimoi/`, the first one found upward from the collection folder; an own recipe replaces the built-in one, own words override the built-in ones word by word
- Subfolder of each collection from `conventions.yml`, which comes with loi-moi and cannot be replaced (e.g. `aufgaben/` uses the subfolders `aufgaben/`)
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

#### Items

Example for an exercises collection

```
learning-material/exercises/c/
├── 01-convergence-sequences/                                        item
│   ├── 01-convergence-sequences-exercises.qmd                       exercise sheet
│   ├── 01-convergence-sequences-exercises.zip                       work files
│   ├── 01-convergence-sequences-exercises-solution-2094a057.qmd     reference solution
│   ├── 01-convergence-sequences-exercises-preview-2094a057.qmd      preview for the teacher
│   └── images/sequence.svg                                          folders in the subfolders
├── 02-convergence-series/                                           item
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

  - action: zip-folders                          # each folder <name>/ in zip/ of the subfolders becomes <name>.zip
    from: zip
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
    subtitle: "${full-title}"
    process: [exercise-scaffold, replace-code]

  - action: archive                              # folder deleted after zip
    name: "${base-name}-${exercises}"
    provides: work-files
    add: "${add}"
```

### Slides

The predefined recipe `slides.yml`, one slide set per item; format and subtitle from the collection's Quarto configuration (e.g. `_metadata.yml`):

```yml
parameters:
  links: {}                                      # label → file, with placeholders
  pdf: false                                     # also a PDF of reveal.js slides

procedure:
  - action: quarto-file
    name: "${base-name}"
    title: "${full-title}"
    process: [insert-links-page]
    links: "${links}"
    pdf: "${pdf}"
    teacher-link-pages-label: "${slides-label}"

  - action: zip-folders                          # each folder <name>/ in zip/ of the subfolders becomes <name>.zip
    from: zip
```

E.g. `01-convergence-sequences.qmd`; for slides rendered as PDF, `link-format: pdf`. The `links` stand right after the header, on page 2 of the slides; a link whose file still has a placeholder (no such file for this item) is left out.

**PDF of reveal.js slides.** Quarto renders reveal.js slides only as HTML. With `pdf: true` in `_collection.yml`, loi-moi also makes a PDF of each slide set, with [decktape](https://github.com/astefanutti/decktape):

```yml
recipe: slides
parameters:
  pdf: true
```

- After Quarto has rendered the collection, loi-moi makes the PDF next to the HTML, e.g. `01-convergence-sequences.pdf`, in the size of the slides (`width` and `height` of the format).
- loi-moi inserts the download link itself, after the `links`: `⬇ Slides as PDF` (`pdf-label` in the words), with the full URL as for the other downloads.
- Only when the whole collection is rendered, as it takes a while (about 2 minutes for 30 slide sets). A preview and a single file are rendered without the PDF, for authoring; an existing PDF stays and is then older than the HTML.
- It needs decktape (`npm install -g decktape`) and `post-render` in the Quarto configuration (see there), which does nothing in a collection without `pdf: true`.
- Errors: `pdf: true` without `post-render`; decktape not installed; a PDF that cannot be made.

`slides-with-notebook.yml`, a notebook for the slides, filled in in class, from the `.qmd` files in the folder `_notebook/` of the subfolder (e.g. `slides/_notebook/notebook.qmd`): the scaffold and the final state, e.g. `01-convergence-sequences-slides.zip` and `01-convergence-sequences-slides-solution-2094a057.zip`; nothing for a building block without `_notebook/`:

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

The collection is a Quarto book; each item is a chapter, e.g. `c/01-convergence-sequences/01-convergence-sequences.qmd`. The predefined recipe `notes.yml`, the heading with an id for cross-references (e.g. `@sec-sequences`):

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

The collection is a Quarto book as for course notes, its items and subfolder as in the collection of the slides (e.g. `subfolder: slides`). The predefined recipe `slides-book.yml`, the title as the chapter title, the headings of the slides one level down (a section `#` becomes `##`, a slide `##` becomes `###`), the pauses removed:

```yml
procedure:
  - action: quarto-file
    name: "${base-name}"
    title: "${title}"
    process: [demote-headings, remove-pauses]

  - action: zip-folders                          # each folder <name>/ in zip/ of the subfolders becomes <name>.zip
    from: zip
```

Speaker notes stay as they are.

## Term papers

Term papers don't follow the topics of the course, so they are not made from building blocks: a small script of its own, without collections and recipes, puts topics from a pool into a template. A folder per year:

```
term-papers/                             learning-material/
├── template.qmd                         └── term-papers/
└── pool/                                    ├── 2026/
    ├── koch-snowflake.qmd                   │   ├── _term-papers.yml
    ├── drug-concentration.qmd               │   ├── _quarto.yml
    ├── …                                    │   └── c/
    └── images/                              │       ├── 01-koch-snowflake.qmd
        └── …                                │       └── …
                                             └── 2027/
```

`_term-papers.yml`, paths relative to its folder:

```yml
pool: ../../../term-papers/pool
template: ../../../term-papers/template.qmd
values:
  deadline: 4 October 2026
  literature: []                         # for topics without literature
topics:                                  # files in the pool, in this order
  - koch-snowflake
  - drug-concentration
overview: >-                             # an entry of the list of all topics (optional)
  <li><a href="https://teacher.github.io/calculus/term-papers/2026/c/${name}.html">${title}</a><br/>${supervisors}</li>
short-list: "${title} (${supervisors})"  # a line of the plain list of all topics (optional)
```

A topic, `pool/koch-snowflake.qmd`:

```markdown
---
title: The Koch snowflake
supervisors:
  - Prof. Jane Doe
  - Dr. John Roe
literature:
  - "Doe, J. (2020): Curves without tangents"
---

The Koch snowflake is made from a triangle by …
```

`template.qmd`:

```markdown
---
subtitle: Term paper Calculus
---

## Assignment

${content}

## Literature

- Course notes Calculus
${literature}

## Submission

Submit your paper by **${deadline}**. If you have questions, ask ${supervisors}.
```

Remarks:

- `pre-render: _extensions/loimoi/term-papers.ts` in `_quarto.yml`, instead of `pre-render.ts`
- `${content}`, on a line of its own, stands for the text of the topic
- Placeholders in the template and the topics: the keys in the header of the topic, otherwise `values`; one without a value is an error naming the topic and the key
- A list as value: a Markdown list if the placeholder stands alone on its line, otherwise joined with commas
- The header of the written file: `title` from the topic (required), the rest from the template
- The images a topic references are copied, so topics can share a folder of images; not those of the template
- `overview`: the HTML for one topic, with its placeholders and `${name}`, the name of its file without extension (`01-koch-snowflake`); the entries of all topics go as a numbered list into `c/overview.html`, not published, to paste into Moodle
- `short-list`: the same as plain text, a line per topic, into `c/short-list.txt`, e.g. to paste into a spreadsheet
- Topics without code: `${…}` is replaced everywhere
- Rendering an earlier year again takes over later changes in the pool: keep the PDFs handed out
- Not on the teacher link pages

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
| `action` | which action: `quarto-file`, `notebook`, `archive` or `zip-folders` | required |
| `name` | file written, relative to the item folder, without extension, with placeholders | required |
| `provides` | placeholder filled with the file, relative to the item folder, e.g. `work-files`; not set if the action writes nothing; not for `zip-folders` | – |

`quarto-file` and `notebook` combine the `.qmd` files of the subfolders and run the processing steps:

| Key | Meaning | Default |
|---|---|---|
| `title`, `subtitle` | title and subtitle in the header, with placeholders | from the parts |
| `heading` | first line of the text, e.g. the heading of a chapter, with placeholders | none |
| `process` | processing steps, in this order | none |

`quarto-file`: writes a Quarto file; the images it references and the folders in `copy-folders` and `src/` copied next to it (see Source material).

| Key | Meaning | Default |
|---|---|---|
| `links` | label → file of the links for `insert-links-page`, with placeholders | none |
| `pdf` | `true`: also a PDF of the rendered reveal.js slides, and the link to it inserted by `insert-links-page` (see Slides) | `false` |
| `teacher-link-pages-label` | label on the teacher link pages, with placeholders | not on the teacher link pages |

**Download links.** A download is a zip that a Quarto file links to with a path relative to the item folder, e.g. one that `notebook`, `archive` or `zip-folders` writes. What loi-moi does with a link to a download while it writes a Quarto file onto the shelf:

1. In the part, the author writes `[work files](${work-files})`.
2. loi-moi fills in the placeholders: `[work files](01-convergence-sequences-exercises.zip)`, a relative link to the zip next to the sheet. It works on the website, but not in a downloaded PDF, as the zip is not next to the PDF.
3. loi-moi replaces the target with the full URL, `site` plus the path of the output folder (see `output-dir`): `[work files](https://teacher.github.io/calculus/exercises/c/01-convergence-sequences/01-convergence-sequences-exercises.zip)`. Quarto renders that, so the link works in HTML and in PDF (Typst, decktape). Without `site` or `output-dir`, this step is skipped.

Quarto doesn't copy a file behind an absolute link into the output folder; `resources` in the Quarto configuration (see there) makes it copy the zips, for HTML and PDF.

`notebook`: writes a Jupyter notebook, zipped (GitHub Pages serves `.ipynb` as text); the code cells without their `#|` lines; skipped for an item without code cells in `from` (e.g. paper-only exercises), its `provides` not set.

| Key | Meaning | Default |
|---|---|---|
| `from` | folder in the subfolders to read from (e.g. `_notebook`) | the subfolders |

`archive`: copies the files of `add` into the folder `name`, which an earlier action wrote, zips it and deletes the folder.

| Key | Meaning | Default |
|---|---|---|
| `add` | files and folders to add (see below) | none |

Entries of `add`:

- `path`: relative to the subfolders of the item, taken from every subfolder that has it
- `/path`: relative to the source material folder, for files shared by all items (e.g. `/_templates/…`)
- `path: new-name`: copied under a new name

`zip-folders`: zips each folder `<name>/` in the folder `from` of the subfolders into `<name>.zip` in the item folder, empty folders included (e.g. a folder structure with `.gitkeep` files); skipped for an item without such a folder. The zips are named after the folders, so it has neither `name` nor `provides` (an error). Errors: a file directly in `from` (not in a folder), a folder of the same name in two building blocks of the item.

| Key | Meaning | Default |
|---|---|---|
| `from` | folder in the subfolders whose folders are zipped (e.g. `zip`) | required |

Processing steps (`process`):

| Step | Does |
|---|---|
| `exercise-sheet` | keeps what belongs on the exercise sheet |
| `exercise-scaffold` | keeps what belongs into the work files |
| `exercise-solution` | keeps what belongs into the solution |
| `notebook-scaffold`, `notebook-solution` | keep what belongs into the scaffold or the final state of a notebook |
| `insert-links-page` | inserts the `links` of the action, with `pdf` also the link to the PDF, right after the header, one paragraph `[⬇ label](file){download="file"}` each; a link whose file still has a placeholder left out, nothing inserted without links |
| `remove-pauses` | removes the pauses of slides (a line `. . .`) from the text; code cells untouched |
| `demote-headings` | moves each heading in the text one level down (`#` → `##`), up to level 5; code cells untouched |
| `attach-src` | adds the files of `src/` as code blocks (not executed, with line numbers) in an appendix, headed e.g. `src/truss.py`; not the files with `lm-no-attach` in the first line (e.g. `# lm-no-attach`), such as copies of code from an earlier sheet |
| `show-markers` | marks in HTML what goes into the scaffold, the solution, or both (given code): a colored line on the left with a label |
| `replace-code` | applies the replacements of the built-in `code-replacements.yml` for the language of the cell to the code of executable cells, e.g. for Julia `include("src/` becomes `# includet("src/` (Quarto renders with `include`, students use Revise) |

What the exercise and notebook steps keep:

**Markers:** `.lm-sheet`, `.lm-scaffold`, `.lm-solution` put their content into exactly that document, wherever they are. Unmarked content follows a default:

- **Exercises:** text is for the sheet, code is for the scaffold and the solution, headings in exercises are for all three. Unmarked code is *given code*: students run it but don't write it. The solution shows given code, as it is understandable only with it; given code that only the students need (e.g. a plot they are to improve) goes into `.lm-scaffold`. Not `#| include: false`: the scaffold keeps the cell as it is.
- **Notebooks:** there is no sheet; text and code are for both, the scaffold and the final state.

Further:

- The setup cell (`#| label: setup`) goes into all documents. It stands at the top level, never inside a div. Setup cells are merged into one, each line once, so they may only contain single-line statements in one language.
- In the scaffold, a heading of an exercise stays only if something to fill in follows in its section (up to the next heading of the same or a higher level): a code cell or the content of `.lm-scaffold`. So a part answered on paper leaves no heading, and an exercise with nothing to fill in is dropped; a part students answer in code needs a cell in the scaffold, if need be an empty one in `.lm-scaffold`. The divs of exercises and of `.lm-scaffold` are left out, only their content stays; in a notebook, the divs of all markers are left out.
- Errors: a setup cell inside a div, a setup cell with a statement over several lines (checked once per item on the `.qmd` files read together, as mistakes seen in practice; other misuse is not checked).

Code in `src/` growing from sheet to sheet: each building block has the code as of its point in the course (e.g. `src/truss.py`), the students extend their own copy from sheet to sheet.

### Properties and their sources

A property belongs to the course (`learning-material/_loimoi.yml`), a collection (`_collection.yml`) or an item.

#### Properties of the course

| Property | Meaning | Set in | Default |
|---|---|---|---|
| `shelf` | folder in each collection for the items | course | `c` |
| `site` | URL of the published site | course | Git; `site-not-set` |
| `source-material` | path of the source material folder, relative to `learning-material/` | course | convention; error |

#### Properties of a collection

| Property | Meaning | Set in | Default |
|---|---|---|---|
| `base-name`, `folder-name` | patterns for the base of the file names and the item folder | `each-item` (course, collection), item | `${folder-name}`, `${nn}-${name}` |
| `subfolder` | subfolder used in each building block (e.g. `slides`) | collection | convention(folder); error |
| `copy-folders` | folders in the subfolders copied next to each Quarto file and into the work files (e.g. `bilder` for Typst's `image`); replaces the default | collection | `[data, daten, scripts, skripte, notizen]` |
| `first-number` | number of the first item | collection | `1` |
| `full-title` | pattern for the full title of the item, e.g. `${title}` to leave out the part title | `each-item` (course, collection), item | `${part-title}: ${title}`, or `${title}` alone |
| `lang` | language of the words (`en`, `de`) | course, collection | Quarto; convention(folder); `en` |
| `link-format` | file type the link pages link to (`html`, `pdf`); an item rendered only in the other one is linked in that | course, collection | `html` |
| `name` | pattern for the name of the item | `each-item` (course, collection), item | `${block-path}` |
| `output-dir` | folder Quarto renders into; its first folder after the `../` is the one published at `site`, e.g. `../../__output/exercises` is `<site>/exercises` | Quarto's configuration | the collection folder |
| project type | `book`: course notes or all slides, the chapter list written | Quarto's configuration | `default` |
| `book: title` | title of a book, its label on the teacher link pages | Quarto's configuration | name of the collection folder |
| `parameters` | values of the parameters of the recipe | collection | recipe |
| `items` | the items, each a path (one building block) or `blocks` with keys of its own | collection | from building blocks |
| `recipe` | recipe that makes the items | collection | required |

#### Properties of the item (item sheet)

All properties can be used as placeholders `${…}` in recipes and parts; some are also used by loi-moi itself (`folder-name` for the item folder, `nn` and `full-title` on the link pages).

| Property | Kind | Meaning | Source |
|---|---|---|---|
| `block-folder`, `block-path` | given | last folder and path of the first building block, numbers stripped (`sequences`, `convergence-sequences`) | path of the first building block |
| `n` | given | number of the item (`1`) | position in the list, `first-number` |
| words (`exercises`, …), `site` | given | words in the collection's language (`aufgaben`), URL of the site | collection |
| `base-name`, `folder-name` | computed | base of the file names, item folder (`01-convergence-sequences`); the recipe adds a suffix to `base-name` | patterns `base-name`, `folder-name` |
| `full-title` | computed | full title of the item (`Convergence: Sequences`) | pattern `full-title` |
| `hash` | computed | part of names students can't guess (`2094a057`) | `nn`, `name` |
| `name` | computed | name of the item, part of names (`convergence-sequences`) | pattern `name` |
| `nn` | computed | `${n}` with two digits (`01`) | `n` |
| `part-title`, `title` | computed | titles (`Convergence`, `Sequences`) | item; `part-title`, `block-title` of the first building block (`_about.yml`, merged along the path) |
| `title-slug` | computed | slug of `${full-title}` (`convergence-sequences`) | `full-title` |
| `work-files`, … | recipe | a file the recipe writes, relative to the item folder, e.g. for a download link (made absolute, see Actions) | action with `provides` |
