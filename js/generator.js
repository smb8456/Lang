function configuration(a){return {declare:a[0]===1?'LET':'SET',out:a[0]===1?'SHOW':'PRINT',prefix:a[1]===1,integer:a[2]===1,keep:a[10]===1}}
function example(c,zero=false){let lines=[`${c.declare} number1 = 20`,`${c.declare} number2 = ${zero?0:5}`];let ops=['+','-','*','/'], names=['ADD','SUBTRACT','MULTIPLY','DIVIDE'];for(let i=zero?3:0;i<4;i++)lines.push(`${c.out} ${c.prefix?names[i]+'(number1, number2)':'number1 '+ops[i]+' number2'}`);return lines.join('\n')+'\n'}
function pythonSource(c){return `import re
import sys

DECLARE = ${JSON.stringify(c.declare)}
OUTPUT = ${JSON.stringify(c.out)}
PREFIX = ${c.prefix?'True':'False'}
INTEGER_DIVISION = ${c.integer?'True':'False'}
CONTINUE_ON_ERROR = ${c.keep?'True':'False'}

def execute(program):
    variables = {}
    def value(token):
        if re.fullmatch(r"-?\\d+", token):
            return int(token)
        if token not in variables:
            raise ValueError("Undefined variable: " + token)
        return variables[token]
    for n, raw in enumerate(program.splitlines(), 1):
        line = raw.strip()
        if not line:
            continue
        try:
            declaration = re.fullmatch(DECLARE + r"\\s+([A-Za-z_]\\w*)\\s*=\\s*(-?\\d+)", line)
            if declaration:
                variables[declaration[1]] = int(declaration[2])
                continue
            if not line.startswith(OUTPUT + " "):
                raise ValueError("Invalid statement")
            expr = line[len(OUTPUT)+1:].strip()
            if PREFIX:
                m = re.fullmatch(r"(ADD|SUBTRACT|MULTIPLY|DIVIDE)\\(\\s*(-?\\d+|[A-Za-z_]\\w*)\\s*,\\s*(-?\\d+|[A-Za-z_]\\w*)\\s*\\)", expr)
                if not m:
                    raise ValueError("Invalid expression")
                op, left, right = m.groups()
                op = {"ADD":"+", "SUBTRACT":"-", "MULTIPLY":"*", "DIVIDE":"/"}[op]
            else:
                m = re.fullmatch(r"(-?\\d+|[A-Za-z_]\\w*)\\s*([+*/-])\\s*(-?\\d+|[A-Za-z_]\\w*)", expr)
                if not m:
                    raise ValueError("Invalid expression")
                left, op, right = m.groups()
            a, b = value(left), value(right)
            if op == "+": result = a + b
            elif op == "-": result = a - b
            elif op == "*": result = a * b
            else:
                if b == 0: raise ValueError("Division by zero")
                result = (abs(a)//abs(b)) * (-1 if (a<0)!=(b<0) else 1) if INTEGER_DIVISION else (a//b if a%b==0 else a/b)
            label = {"+":"Addition", "-":"Subtraction", "*":"Multiplication", "/":"Division"}[op]
            print(f"{label}: {result}")
        except (ValueError, ArithmeticError) as error:
            print(f"Error on line {n}: {error}")
            if not CONTINUE_ON_ERROR:
                break

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python interpreter.py program.lang")
    else:
        with open(sys.argv[1], encoding="utf-8") as file:
            execute(file.read())
`}
function racketSource(c){return String.raw`#lang racket
(define declare ${JSON.stringify(c.declare)})
(define output ${JSON.stringify(c.out)})
(define prefix? ${c.prefix?'#t':'#f'})
(define integer-division? ${c.integer?'#t':'#f'})
(define continue? ${c.keep?'#t':'#f'})
(define (execute program)
  (define vars (make-hash))
  (define (value t)
    (if (regexp-match? #px"^-?[0-9]+$" t) (string->number t)
        (hash-ref vars t (lambda () (error 'Lang "Undefined variable: ~a" t)))))
  (define decl-rx (pregexp (string-append "^" declare "\\s+([A-Za-z_][A-Za-z_0-9]*)\\s*=\\s*(-?[0-9]+)$")))
  (let/ec stop
    (for ([raw (in-list (string-split program "\n" #:trim? #f))] [n (in-naturals 1)])
      (define line (string-trim raw))
      (unless (string=? line "")
        (with-handlers ([exn:fail? (lambda (e) (printf "Error on line ~a: ~a\n" n (exn-message e)) (unless continue? (stop (void))))])
          (define d (regexp-match decl-rx line))
          (cond [d (hash-set! vars (second d) (string->number (third d)))]
                [(string-prefix? line (string-append output " "))
                 (define expr (string-trim (substring line (+ 1 (string-length output)))))
                 (define m (regexp-match (if prefix? #px"^(ADD|SUBTRACT|MULTIPLY|DIVIDE)\\(\\s*(-?[0-9]+|[A-Za-z_][A-Za-z_0-9]*)\\s*,\\s*(-?[0-9]+|[A-Za-z_][A-Za-z_0-9]*)\\s*\\)$" #px"^(-?[0-9]+|[A-Za-z_][A-Za-z_0-9]*)\\s*([+*/-])\\s*(-?[0-9]+|[A-Za-z_][A-Za-z_0-9]*)$") expr))
                 (unless m (error 'Lang "Invalid expression"))
                 (define op (if prefix? (hash-ref (hash "ADD" "+" "SUBTRACT" "-" "MULTIPLY" "*" "DIVIDE" "/") (second m)) (third m)))
                 (define a (value (if prefix? (third m) (second m))))
                 (define b (value (fourth m)))
                 (define result (cond [(equal? op "+") (+ a b)] [(equal? op "-") (- a b)] [(equal? op "*") (* a b)] [else (when (zero? b) (error 'Lang "Division by zero")) (if integer-division? (quotient a b) (if (zero? (remainder a b)) (quotient a b) (exact->inexact (/ a b))))]))
                 (printf "~a: ~a\n" (hash-ref (hash "+" "Addition" "-" "Subtraction" "*" "Multiplication" "/" "Division") op) result)]
                [else (error 'Lang "Invalid statement")]))))))
(module+ main
  (define args (current-command-line-arguments))
  (if (= (vector-length args) 1) (execute (file->string (vector-ref args 0))) (displayln "Usage: racket interpreter.rkt program.lang")))
`}
function download(name,content){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([content],{type:'text/plain'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
