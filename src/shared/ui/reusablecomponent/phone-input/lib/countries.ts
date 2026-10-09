import {
  getCountries,
  getCountryCallingCode,
  type CountryCode,
} from "libphonenumber-js/min";

export interface CountryEntry {
  iso: CountryCode;
  code: string;
  name: string;
  flag: string;
}

/** 🇮🇳 from "IN" (regional indicator symbols). */
export const flagOf = (iso: string) =>
  String.fromCodePoint(
    ...[...iso.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65),
  );

let cache: CountryEntry[] | null = null;

/** All countries with calling codes; names in the browser's language. */
export function countryList(): CountryEntry[] {
  if (cache) return cache;
  const names =
    typeof Intl.DisplayNames === "function"
      ? new Intl.DisplayNames([], { type: "region" })
      : null;
  cache = getCountries()
    .map((iso) => ({
      iso,
      code: getCountryCallingCode(iso),
      name: names?.of(iso) ?? iso,
      flag: flagOf(iso),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return cache;
}

/** Region from the browser language ("en-IN" → "IN"), if it is a known country. */
export function browserCountry(): CountryCode | undefined {
  const region = navigator.language.split("-")[1]?.toUpperCase();
  return countryList().find((c) => c.iso === region)?.iso;
}

/** Splits "+91123" into the country and the rest; prefers `preferred` when several share the code. */
export function splitNumber(
  value: string,
  preferred?: string,
): { country?: CountryEntry; rest: string } {
  if (!value.startsWith("+")) return { rest: value };
  const digits = value.slice(1);
  const matches = countryList().filter((c) => digits.startsWith(c.code));
  if (matches.length === 0) return { rest: value };
  const longest = Math.max(...matches.map((c) => c.code.length));
  const best = matches.filter((c) => c.code.length === longest);
  const country = best.find((c) => c.iso === preferred) ?? best[0];
  return { country, rest: digits.slice(country.code.length) };
}
