import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { buildProject } from "./builder.ts";
import { createLitProject, resolveProjectDir } from "./scaffold.ts";

const testRoot = join(import.meta.dir, "__test_scaffold_tmp__");

describe("createLitProject", () => {
  test("creates a buildable TypeScript and Lit starter", async () => {
    const projectName = "hello";
    const projectDir = join(testRoot, projectName);
    const outDir = join(projectDir, "dist");
    await rm(testRoot, { recursive: true, force: true });
    await mkdir(testRoot, { recursive: true });

    try {
      await expect(createLitProject(projectName, testRoot)).resolves.toBe(
        projectDir,
      );
      expect(existsSync(join(projectDir, "src", "index.html"))).toBe(true);
      expect(existsSync(join(projectDir, "src", "hello-starter.ts"))).toBe(
        true,
      );

      const app = await Bun.file(join(projectDir, "src", "hello-starter.ts"))
        .text();
      expect(app).toContain("LitElement");

      await buildProject(join(projectDir, "src"), outDir, {
        kind: "txt",
        file: "deps.txt",
      });
      const indexHtml = await Bun.file(join(outDir, "index.html")).text();
      const jsFiles = await Array.fromAsync(new Bun.Glob("*.js").scan(outDir));
      expect(jsFiles.some((file) => /^hello-starter[.-]/.test(file))).toBe(
        true,
      );
      expect(indexHtml).not.toContain(".ts");
      expect(indexHtml).toMatch(/hello-starter[.-][0-9a-z]+\.js/);
    } finally {
      await rm(testRoot, { recursive: true, force: true });
    }
  });

  test("refuses to overwrite an existing project directory", async () => {
    await rm(testRoot, { recursive: true, force: true });
    await mkdir(join(testRoot, "hello"), { recursive: true });

    try {
      await expect(createLitProject("hello", testRoot)).rejects.toThrow(
        "already exists",
      );
    } finally {
      await rm(testRoot, { recursive: true, force: true });
    }
  });

  test("rejects unsafe project names", () => {
    for (
      const name of [
        "",
        ".",
        "..",
        "../escape",
        "nested/project",
        "/tmp/project",
        " project",
        "project ",
      ]
    ) {
      expect(() => resolveProjectDir(name, testRoot)).toThrow();
    }
  });
});
