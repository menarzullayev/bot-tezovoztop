import { describe, expect, it } from "vitest";

import { compile, parseMessages } from "../scripts/fluent.ts";

const table = (source: string) => parseMessages(source, "x.ftl");

describe("Fluent compiler", () => {
  it("compiles text and variables for every locale", () => {
    const hi = table("hi = Hi { $name }!\n");

    expect(compile({ uz: hi, ru: hi, en: hi })).toContain('"hi": (a) => "Hi " + a["name"] + "!",');
  });

  it.each([
    ["= broken\n", /syntax error/],
    ["-brand = X\n", /terms are not supported/],
    ["a = 1\na = 2\n", /duplicate key a/],
    ["a = { -brand }\n", /only \{ \$variable \}/],
    ["a = x\n    .title = y\n", /attributes are not supported/],
  ])("rejects %j", (source, message) => {
    expect(() => table(source)).toThrow(message);
  });

  it("requires the same keys and variables in all locales", () => {
    const one = table("hi = { $name }\n");

    expect(() => compile({ uz: one, ru: table("other = x\n"), en: one })).toThrow(/missing in/);
    expect(() => compile({ uz: one, ru: table("hi = { $user }\n"), en: one })).toThrow(/differ/);
  });
});
