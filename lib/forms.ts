// Reads a required text field from a submitted form, trimmed and capped, or throws a message the page can show.
export function text(form: FormData, name: string, { max = 200, optional = false } = {}): string {
  const value = String(form.get(name) ?? "").trim();
  if (!value && !optional) throw new Error(`${name} is required.`);
  if (value.length > max) throw new Error(`${name} is longer than ${max} characters.`);
  return value;
}

// An optional calendar date from <input type="date">, as YYYY-MM-DD, or null when it's left empty.
export function date(form: FormData, name: string): string | null {
  const value = text(form, name, { max: 10, optional: true });
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) throw new Error(`${name} isn't a date.`);
  return value;
}

export function email(form: FormData, name = "email"): string {
  const value = text(form, name, { max: 254 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error("That doesn't look like an email address.");
  return value;
}
