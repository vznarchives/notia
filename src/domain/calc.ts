/**
 * Scientific calculator: a small recursive-descent parser/evaluator.
 * No eval / Function — only the grammar below can run.
 *
 *   expr    := term (('+' | '-') term)*
 *   term    := unary (('*' | '/') unary | <implicit multiplication>)*
 *   unary   := ('-' | '+') unary | power
 *   power   := postfix ('^' unary)?            (right-associative)
 *   postfix := primary ('!' | '%')*
 *   primary := number | constant | func '(' expr ')' | '(' expr ')' | '√' unary
 */

export type AngleMode = "DEG" | "RAD";

/**
 * Named constants (exact CODATA 2018 / SI values). Identifiers are case-insensitive in the parser,
 * so G (gravitational constant) is written "gc" to keep it apart from g (standard gravity).
 */
export const CONSTANTS: Record<string, { value: number; label: string; key: string }> = {
  g: { value: 9.80665, label: "Standard gravity, m/s²", key: "g" },
  gc: { value: 6.6743e-11, label: "Gravitational constant G, N·m²/kg²", key: "G" },
  c: { value: 299792458, label: "Speed of light, m/s", key: "c" },
  na: { value: 6.02214076e23, label: "Avogadro constant, 1/mol", key: "Nₐ" },
  qe: { value: 1.602176634e-19, label: "Elementary charge, C", key: "qₑ" },
  kb: { value: 1.380649e-23, label: "Boltzmann constant, J/K", key: "k_B" },
};

export class CalcError extends Error {}

type Tok = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };

const FUNCS = ["sin", "cos", "tan", "asin", "acos", "atan", "sqrt", "cbrt", "ln", "log", "exp", "abs"] as const;
type Fn = (typeof FUNCS)[number];

function tokenize(src: string): Tok[] {
  const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, " pi ").replace(/\s+/g, " ");
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === " ") {
      i++;
    } else if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i));
      if (!m) throw new CalcError("That number isn't complete");
      out.push({ t: "num", v: Number(m[0]) });
      i += m[0].length;
    } else if (/[a-zA-Z]/.test(c)) {
      const m = /^[a-zA-Z]+/.exec(s.slice(i))!;
      out.push({ t: "id", v: m[0].toLowerCase() });
      i += m[0].length;
    } else if ("+-*/^()!%√".includes(c)) {
      out.push({ t: "op", v: c });
      i++;
    } else {
      throw new CalcError(`“${c}” isn't something the calculator understands`);
    }
  }
  return out;
}

export function evaluate(src: string, opts: { angle?: AngleMode; ans?: number } = {}): number {
  const angle = opts.angle ?? "DEG";
  const toks = tokenize(src);
  if (!toks.length) throw new CalcError("Type an expression first");
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === "op" && peek().v === v;
  const toRad = (x: number) => (angle === "DEG" ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angle === "DEG" ? (x * 180) / Math.PI : x);
  // sin(180°) should be 0, not 1.2e-16
  const tidy = (x: number) => (Math.abs(x) < 1e-14 ? 0 : x);

  const call = (f: Fn, x: number): number => {
    switch (f) {
      case "sin":
        return tidy(Math.sin(toRad(x)));
      case "cos":
        return tidy(Math.cos(toRad(x)));
      case "tan": {
        if (Math.abs(tidy(Math.cos(toRad(x)))) === 0) throw new CalcError("tan is undefined at that angle");
        return tidy(Math.tan(toRad(x)));
      }
      case "asin":
        if (x < -1 || x > 1) throw new CalcError("asin needs a value between −1 and 1");
        return fromRad(Math.asin(x));
      case "acos":
        if (x < -1 || x > 1) throw new CalcError("acos needs a value between −1 and 1");
        return fromRad(Math.acos(x));
      case "atan":
        return fromRad(Math.atan(x));
      case "sqrt":
        if (x < 0) throw new CalcError("Square root of a negative number isn't real");
        return Math.sqrt(x);
      case "cbrt":
        return Math.cbrt(x);
      case "ln":
        if (x <= 0) throw new CalcError("ln needs a positive number");
        return Math.log(x);
      case "log":
        if (x <= 0) throw new CalcError("log needs a positive number");
        return Math.log10(x);
      case "exp":
        return Math.exp(x);
      case "abs":
        return Math.abs(x);
    }
  };

  const factorial = (x: number) => {
    if (x < 0 || !Number.isInteger(x)) throw new CalcError("Factorial needs a whole number ≥ 0");
    if (x > 170) throw new CalcError("That factorial is too large");
    let r = 1;
    for (let i = 2; i <= x; i++) r *= i;
    return r;
  };

  function primary(): number {
    const tk = peek();
    if (!tk) throw new CalcError("The expression ends too early");
    if (tk.t === "num") {
      p++;
      return tk.v;
    }
    if (tk.t === "id") {
      p++;
      if (tk.v === "pi") return Math.PI;
      if (tk.v === "e") return Math.E;
      if (tk.v in CONSTANTS) return CONSTANTS[tk.v].value;
      if (tk.v === "ans") {
        if (opts.ans == null) throw new CalcError("There's no previous answer yet");
        return opts.ans;
      }
      if ((FUNCS as readonly string[]).includes(tk.v)) {
        if (!isOp("(")) throw new CalcError(`${tk.v} needs brackets, like ${tk.v}(30)`);
        p++;
        const x = expr();
        if (!isOp(")")) throw new CalcError("A bracket isn't closed");
        p++;
        return call(tk.v as Fn, x);
      }
      throw new CalcError(`“${tk.v}” isn't a function or constant here`);
    }
    if (tk.v === "(") {
      p++;
      const x = expr();
      if (!isOp(")")) throw new CalcError("A bracket isn't closed");
      p++;
      return x;
    }
    if (tk.v === "√") {
      p++;
      return call("sqrt", unary());
    }
    if (tk.v === ")") throw new CalcError("There's a closing bracket without an opening one");
    throw new CalcError(`“${tk.v}” is in an unexpected place`);
  }

  function postfix(): number {
    let x = primary();
    while (isOp("!") || isOp("%")) {
      x = peek().v === "!" ? factorial(x) : x / 100;
      p++;
    }
    return x;
  }

  function power(): number {
    const base = postfix();
    if (isOp("^")) {
      p++;
      const ex = unary();
      const r = Math.pow(base, ex);
      if (Number.isNaN(r)) throw new CalcError("That power isn't a real number");
      return r;
    }
    return base;
  }

  function unary(): number {
    if (isOp("-")) {
      p++;
      return -unary();
    }
    if (isOp("+")) {
      p++;
      return unary();
    }
    return power();
  }

  function term(): number {
    let x = unary();
    for (;;) {
      if (isOp("*")) {
        p++;
        x *= unary();
      } else if (isOp("/")) {
        p++;
        const d = unary();
        if (d === 0) throw new CalcError("Can't divide by zero");
        x /= d;
      } else if (peek() && (peek().t === "num" || peek().t === "id" || isOp("(") || isOp("√"))) {
        x *= power(); // implicit multiplication: 2pi, 3(4+1), 2sin(30)
      } else return x;
    }
  }

  function expr(): number {
    let x = term();
    while (isOp("+") || isOp("-")) {
      const op = peek().v;
      p++;
      const y = term();
      x = op === "+" ? x + y : x - y;
    }
    return x;
  }

  const result = expr();
  if (p < toks.length) throw new CalcError(isOp(")") ? "There's a closing bracket without an opening one" : "Something is left over at the end of the expression");
  if (!Number.isFinite(result)) throw new CalcError("The result is too large or undefined");
  return result;
}

/** Up to 12 significant digits; scientific notation for very large/small values. */
export function formatNumber(n: number, sci = false): string {
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (sci || abs >= 1e12 || abs < 1e-6) {
    const [m, e] = n.toExponential(9).split("e");
    return `${Number(m)}×10^${Number(e)}`;
  }
  return String(Number(n.toPrecision(12)));
}
