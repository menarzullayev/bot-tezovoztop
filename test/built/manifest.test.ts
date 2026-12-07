// What `tgcloud push` uploads must be self-contained: schema.js, lib/**/*.js, handlers/*.js.
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const entries = (dir: string) => readdirSync(dir, { withFileTypes: true, recursive: true });
const files = (dir: string) =>
  entries(dir)
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/"));
const modules = ["schema.js", ...files("lib"), ...files("handlers")];

it("holds only JavaScript modules, with flat handlers", () => {
  expect(modules.filter((path) => !path.endsWith(".js"))).toEqual([]);
  expect(entries("handlers").filter((entry) => entry.isDirectory())).toEqual([]);
});

it("imports only the platform SDK and other deployed modules, by bare name", () => {
  const known = new Set(["sdk", "sdk/db", ...modules.map((path) => path.slice(0, -3))]);
  const broken = modules.flatMap((path) =>
    [...readFileSync(path, "utf8").matchAll(/^(?:import|export)\b[^;]*?\bfrom\s+"([^"]+)"/gm)]
      .map((match) => match[1] ?? "")
      .filter((name) => !known.has(name))
      .map((name) => `${path}: ${name}`),
  );
  expect(broken).toEqual([]);
});

it("exports what the platform looks for", async () => {
  const handlers = files("handlers").map((path) => path.slice("handlers/".length, -3));
  expect(handlers.sort()).toEqual([
    "callback_query",
    "message",
    "pre_checkout_query",
    "shipping_query",
  ]);
  for (const name of handlers) {
    const module = (await import(`../../handlers/${name}.js`)) as { default: unknown };
    expect(typeof module.default).toBe("function");
  }
  expect(Object.keys((await import("schema")) as object).sort()).toEqual(["probes", "visitors"]);
});
