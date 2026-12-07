# Lang
A white and green programming language design studio built with HTML, CSS and JavaScript. No backend or deployment required.

## Run
Open `index.html` in a browser (or run `python -m http.server 8000` and visit localhost:8000). Enter a name, select Python or DrRacket, complete 11 stages, and download the matching interpreter and examples. Put downloaded files in the same directory.

Default Python example from the project root:
```
python interpreters/interpreter.py examples/calculator.lang
python interpreters/interpreter.py examples/division_by_zero.lang
```
DrRacket option: install Racket, then run `racket interpreters/interpreter.rkt examples/calculator.lang` in a terminal (or use downloaded matching files). Python is the tested implementation; Racket needs local runtime verification.

## Scope
Keyword style, expression style, division behavior and error policy change the generated interpreter. The other seven stages document core behavior or future design choices. The interpreter supports integer declarations, global variables, two-operand arithmetic output, sequential execution, automatic host memory management and error reporting. Strings, booleans, local scope, user functions, loops, imports, comparison and logical operators, manual memory allocation and nested expressions are not implemented. The website uses deterministic templates, not a live AI API.

## Testing
Python calculator and zero division tested; website navigation and download tested with browser content loaded directly because local navigation was blocked in the test environment. Racket runtime was unavailable. Review the presentation's AI reflection and personalize it before submitting.
