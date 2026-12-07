import re
import sys

DECLARE = "SET"
OUTPUT = "PRINT"
PREFIX = False
INTEGER_DIVISION = False
CONTINUE_ON_ERROR = False

def execute(program):
    variables = {}
    def value(token):
        if re.fullmatch(r"-?\d+", token):
            return int(token)
        if token not in variables:
            raise ValueError("Undefined variable: " + token)
        return variables[token]
    for n, raw in enumerate(program.splitlines(), 1):
        line = raw.strip()
        if not line:
            continue
        try:
            declaration = re.fullmatch(DECLARE + r"\s+([A-Za-z_]\w*)\s*=\s*(-?\d+)", line)
            if declaration:
                variables[declaration[1]] = int(declaration[2])
                continue
            if not line.startswith(OUTPUT + " "):
                raise ValueError("Invalid statement")
            expr = line[len(OUTPUT)+1:].strip()
            if PREFIX:
                m = re.fullmatch(r"(ADD|SUBTRACT|MULTIPLY|DIVIDE)\(\s*(-?\d+|[A-Za-z_]\w*)\s*,\s*(-?\d+|[A-Za-z_]\w*)\s*\)", expr)
                if not m:
                    raise ValueError("Invalid expression")
                op, left, right = m.groups()
                op = {"ADD":"+", "SUBTRACT":"-", "MULTIPLY":"*", "DIVIDE":"/"}[op]
            else:
                m = re.fullmatch(r"(-?\d+|[A-Za-z_]\w*)\s*([+*/-])\s*(-?\d+|[A-Za-z_]\w*)", expr)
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
