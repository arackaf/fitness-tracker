export function add(a: number, b: number) {
  if (isNaN(a) || isNaN(b)) {
    return NaN;
  }
  if (typeof a !== "number" || typeof b !== "number") {
    throw new Error("Invalid numbers");
  }
  return a + b;
}

export function divide(a: number, b: number) {
  if (isNaN(a) || isNaN(b)) {
    return NaN;
  }
  if (typeof a !== "number" || typeof b !== "number") {
    throw new Error("Invalid numbers");
  }

  if (b === 0) {
    throw new Error("Cannot divide by zero");
  }
  return a / b;
}
