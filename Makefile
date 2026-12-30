COURSES = examples/nummat examples/numpde examples/mathe-b
EXAMPLES = examples/python-flat examples/julia-parts examples/r-topics $(COURSES)
COLLECTIONS = examples/python-flat/learning-material/aufgaben examples/julia-parts/learning-material/course \
	examples/julia-parts/learning-material/exercises \
	examples/julia-parts/learning-material/notes examples/julia-parts/learning-material/slides examples/r-topics/learning-material/exercises \
	examples/r-topics/learning-material/theory-slides examples/r-topics/learning-material/programming-slides \
	examples/r-topics/learning-material/all-slides examples/r-topics/learning-material/term-papers/2026 \
	examples/nummat/lernpfad/aufgaben \
	examples/nummat/lernpfad/folien examples/nummat/lernpfad/skript \
	examples/nummat/lernpfad/studienarbeiten/2027 \
	examples/nummat/lernpfad/veranstaltung examples/numpde/lernpfad/aufgaben examples/numpde/lernpfad/folien \
	examples/numpde/lernpfad/veranstaltung \
	examples/mathe-b/lernpfad/aufgaben \
	examples/mathe-b/lernpfad/r-folien examples/mathe-b/lernpfad/r-folien-alle examples/mathe-b/lernpfad/statistik-folien \
	examples/mathe-b/lernpfad/statistik-skript examples/mathe-b/lernpfad/studienarbeiten/2027 \
	examples/mathe-b/lernpfad/veranstaltung
LEARNING_MATERIALS = examples/python-flat/learning-material examples/julia-parts/learning-material \
	examples/r-topics/learning-material examples/mathe-b/lernpfad examples/nummat/lernpfad examples/numpde/lernpfad

# Copy the extension into the example projects (Quarto does not follow a symlink to an extension)
examples:
	for example in $(EXAMPLES); do \
		rm -rf $$example/_extensions/loimoi; \
		mkdir -p $$example/_extensions; \
		cp -R _extensions/loimoi $$example/_extensions/; \
	done
	# Courses: tinh from the symlink <course>/tinh (to quarto-tinh/_extensions), if there
	for course in $(COURSES); do \
		if [ -d $$course/tinh ]; then \
			rm -rf $$course/_extensions/matthiasbaitsch; \
			cp -R $$course/tinh/ $$course/_extensions/matthiasbaitsch; \
		fi; \
	done

# Render the public examples; nummat and numpde need numMat and numPDE on this machine
render: render-python-flat render-julia-parts render-r-topics

# Python from the virtual environment of the example
render-python-flat: examples
	uv run --project examples/python-flat quarto render examples/python-flat/learning-material/aufgaben --execute-daemon 300

render-julia-parts: examples
	-quarto call engine julia kill
	quarto render examples/julia-parts/learning-material/course
	quarto render examples/julia-parts/learning-material/exercises --execute-daemon 300
	quarto render examples/julia-parts/learning-material/notes
	quarto render examples/julia-parts/learning-material/slides --execute-daemon 300

render-r-topics: examples
	quarto render examples/r-topics/learning-material/exercises --execute-daemon 300
	quarto render examples/r-topics/learning-material/theory-slides --execute-daemon 300
	quarto render examples/r-topics/learning-material/programming-slides --execute-daemon 300
	quarto render examples/r-topics/learning-material/all-slides
	quarto render examples/r-topics/learning-material/term-papers/2026

# pyproject.toml and uv.lock are symlinks to numMat's; Jupyter is in its group `render`
render-nummat: examples render-studienarbeiten-nummat
	uv run --project examples/nummat --group render quarto render examples/nummat/lernpfad/aufgaben --execute-daemon 300
	uv run --project examples/nummat --group render quarto render examples/nummat/lernpfad/folien --execute-daemon 300
	uv run --project examples/nummat --group render quarto render examples/nummat/lernpfad/skript --execute-daemon 300
	uv run --project examples/nummat --group render quarto render examples/nummat/lernpfad/veranstaltung --execute-daemon 300

# Project.toml, Manifest.toml and _setup.jl are symlinks to numPDE's
render-numpde: examples
	-quarto call engine julia kill
	quarto render examples/numpde/lernpfad/aufgaben --execute-daemon 300
	quarto render examples/numpde/lernpfad/folien
	quarto render examples/numpde/lernpfad/veranstaltung

# R packages from the R installation, as in Mathematik B
render-mathe-b: examples render-studienarbeiten-mathe-b
	quarto render examples/mathe-b/lernpfad/aufgaben --execute-daemon 300
	quarto render examples/mathe-b/lernpfad/r-folien --execute-daemon 300
	quarto render examples/mathe-b/lernpfad/r-folien-alle --execute-daemon 300
	quarto render examples/mathe-b/lernpfad/statistik-folien --execute-daemon 300
	quarto render examples/mathe-b/lernpfad/statistik-skript --execute-daemon 300
	quarto render examples/mathe-b/lernpfad/veranstaltung --execute-daemon 300

# The term papers of Mathematik B and numMat, topics and template from the courses
render-studienarbeiten: render-studienarbeiten-mathe-b render-studienarbeiten-nummat

render-studienarbeiten-mathe-b: examples
	quarto render examples/mathe-b/lernpfad/studienarbeiten/2027

render-studienarbeiten-nummat: examples
	quarto render examples/nummat/lernpfad/studienarbeiten/2027

# The teacher link pages (links.html, links-site.html) of the examples, the courses if they are on this machine
write-teacher-link-pages:
	for folder in $(LEARNING_MATERIALS); do \
		if [ -d $$folder ]; then \
			deno run --allow-all _extensions/loimoi/write-teacher-link-pages.ts $$folder || exit 1; \
		fi; \
	done

# Remove what loi-moi, Quarto and `make examples` produced in the examples
clean:
	rm -rf __output
	for example in $(EXAMPLES); do rm -rf $$example/_extensions/loimoi; done
	for collection in $(COLLECTIONS); do rm -rf $$collection/c $$collection/generated $$collection/.quarto; done

.PHONY: examples write-teacher-link-pages render render-python-flat render-julia-parts render-r-topics render-nummat render-numpde render-mathe-b render-studienarbeiten \
	render-studienarbeiten-mathe-b render-studienarbeiten-nummat clean
