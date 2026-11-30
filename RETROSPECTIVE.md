# Retrospective

## Refactoring the tests (2026-11-25)

Result: tests against reference products (`tests/expected/`), examples covering all functionality, invalid input as files in `tests/invalid/`, test code from 727 to 146 lines (commit `c531a81`). The path there was long: Claude worked carefully but mostly in the wrong direction, and the user had to bring in the simplifications one by one.

### What went wrong

- **Keeping instead of questioning.** Almost every first proposal was to keep something: the step tests "because they show which step is responsible", the error tests, `collection.test`, the `checkStructure` checks (defended with a guess that they came from real cases). Each time the user had to ask "why do we need that?".
- **No goal stated at the start.** The principle that ended up carrying everything came from the user, piece by piece: the examples cover all functionality, code only for what cannot be covered and is not trivial, invalid input as data. It should have been proposed at the start as the end state; instead the work optimized locally, file by file.
- **Adding complexity.** For a `.lm-solution` in a callout, Claude proposed one more check against misuse, the opposite of simplifying. Test code was written compact rather than readable; the user had to ask for explicit code.
- **Side effects not watched.** Validating each file separately doubled the test runtime, noticed only when the user asked about the duration. A wrong assertion (`src/`) was copied from an old test; a line count was off; "8ff" was misread.
- **The same pattern before, with the course notes.** The book was built on a structure that was not clean yet, until the user stopped and went back.

### What worked

Execution: changes tested, results checked against the reference files, real problems named (a `.lm-solution` in a callout lost in the solution; Pandoc as the cause of the slow tests).

### Lesson

First ask what the simplest end state is and propose it; then look at what exists with the question "what can go?", not "what should stay?". Measure the effects of a change, not only its correctness.

## Performance of the pre-render (2026-11-25)

Result: one Pandoc run per product instead of 4–5 per `QuartoFile`; `Basket.document()` reads and validates the `.qmd` files once for all actions, `ReplacePlaceholders` and `AttachSrc` work on the nodes; the snapshot test from about 50 s to 4 s. The decisive questions came from the user ("who initiates the parsing?", "should it be one document?").

### What went wrong

- **A guess instead of a measurement.** The first idea, "pre-render as a function", assumed that starting Deno was slow. Only when the user asked how long the test runs was it measured: Pandoc, about 200 ms per run.
- **Treating the symptom.** Knowing that the same content was parsed several times, Claude made repeated parsing cheap (a cache keyed by the text) instead of asking why it happens. The cache was chosen because it was the smallest change, not because it was the right design.
- **Not following the data flow.** Claude had listed the three places that start Pandoc, but proposed a fix for each instead of seeing the common cause. The question "who owns the document?" leads directly to the solution: the basket is the source, it reads once, everyone else uses that document.
- **The existing division of work taken as given.** That each `QuartoFile` reads for itself and that `ReplacePlaceholders` goes through text was treated as fixed, not questioned.

### Lesson

Measure first. Then do not ask how to make the expensive thing cheaper, but why it happens more often than needed and where the data really belongs.

## Naming operations (2026-11-25)

In `AttachSrc`, the user proposed `QmdDocument.appendNode` for `new QmdDocument(doc.header, [...doc.nodes, node])`.

### What went wrong

- **Existing classes treated as fixed.** Claude solved the task inside the file being edited and avoided extending the interface of another class like `QmdDocument`, as that felt like a bigger change; the same pattern as with the cache: the smallest diff instead of the right place.
- **Generic even when looking.** Asked about the line, Claude found the pattern and proposed `withNodes`/`withHeader`, mechanics one level up; the user named the actual operation: `appendNode`.

## Naming products and files (2026-11-26)

Result: `file-name` became `base-name` (the recipe adds its suffix), `nn-name` became the configurable `folder-name`, `product-naming` became the rule `name` with the placeholders `${block-path}`, `${block-folder}`, `${title-slug}`; `${hash}` from `${nn}-${name}`; the placeholders in SPEC split into configurable globally, configurable in `loimoi.yml` and derived. Every conceptual step came from the user; it was hard to get Claude to work on the conceptual level instead of the implementation level.

### What went wrong

- **Answers at the level of the code.** Asked about names and configuration, Claude answered with lines, existing options and the cheapest change: a `file-name` default per recipe instead of one base name for all products of a series; a third keyword `product-naming: folder` because `Folder.name` already had the option, instead of rules with placeholders.
- **Names after construction, not meaning.** `nn-name` was kept and renamed without asking what it is; the user pointed out that names describe content or usage.
- **Classification by mechanics.** The placeholder table was first sorted by level (language, collection, product, recipe); the classification that matters for the user, configurable or derived, came from the user, and the table went through about ten small rounds.
- **Consequences checked after recommending.** Removing `product-naming` was recommended before looking at the courses (all four use `titles`); the hash was tied to `folder-name` without thinking; `about.yml` files were proposed before checking that they would duplicate every title in the layout by subject.

### Lesson

For questions about configuration and naming, first describe the model: which things exist (product: number, titles, name, folder, files), where their values come from (building block, rule in `loimoi.yml`, product entry), what the user configures; then derive the implementation. Check the consequences (courses, layouts, stability of names) before recommending.

## Wiring up the settings (2026-11-29)

Result: `LearningMaterial`, `SettingsResolver` (`courseSettings()`, `collectionSettings(folder)`), `Configuration` (reads `_loimoi.yml` and `_collection.yml` against `config/configuration.yml`, a collection starts from its course, one getter per type), `Conventions` with static lookups, `ProductSheetMaker`, `replace-code` as an explicit step, value checks removed in favour of a later validation at the start (commit `468063f`). The code works the same, the snapshots are unchanged except the r-topics shelf; the resolver became readable only through the user's corrections.

### What went wrong

- **Too many words.** Long lists of issues where one point was needed, details raised as if important, questions the user could not follow ("what are you talking about").
- **Too complicated first.** `layers` with a general `lookup`, `merge` with `takeFrom`, overloads with `!`, a JSON schema; the simple versions came from the user: fill a record from the defaults, then from the file; merge when reading a collection; the type in the method name instead of a cast.
- **Acting before agreement.** Edits started while the user wanted to discuss, once leaving a half-edited file to roll back; extra changes bundled in that were not asked for.
- **Checks spread through the code.** Custom error messages and checks in the resolver and the job planner (`link-format`, `blocks`, `_collection.yml`, the `try` in `jobs()`), instead of seeing that validating user input belongs in one place at the start and that later errors are programming errors.

### What worked

SPEC → DESIGN → code with the tests green after every step; the snapshot test showed each change of behaviour (the shelf of the r-topics slides). Naming the pattern (layered configuration) helped to settle the structure.

### Lesson

Start with the simplest version that follows the data (here: two configurations and defaults). One point per message, plain words, a short code example. Change nothing before agreement, and only what was agreed.

### On AI and good software

Asked how AI could replace people who care about good software: judging by this session, it does not. What made the code good came from the user: a feel for simplicity, names that state the intention, knowing what matters now and what does not, and pushing back until the structure was clear. Claude contributed speed with the mechanics: drafting, renaming across files, keeping tests and documents in sync, recalling patterns. On its own it produced code that works and looks thorough but is more complicated than needed; restraint and taste are where current models are weak, and they are the hard part. For now AI shifts the work from typing to judging, which only pays off if someone who cares does the judging; without that, the result is more code, not better code.
