import { existsSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { basename, isAbsolute, relative, resolve } from "node:path";

interface TemplateFile {
  path: string;
  content: string;
}

const templateFiles: TemplateFile[] = [
  {
    path: "src/index.html",
    content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Biu Lit Starter</title>
    <script type="importmap">
    {
      "imports": {
        "lit": "https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js",
        "lit/decorators.js": "https://cdn.jsdelivr.net/npm/lit@3.3.3/decorators.js",
        "@lit/reactive-element/": "https://cdn.jsdelivr.net/npm/@lit/reactive-element@2.1.2/"
      }
    }
    </script>
  </head>

  <body>
    <hello-starter></hello-starter>
    <a href="https://mindon.dev/biu/">biu</a>
    <script type="module" src="./hello-starter.ts"></script>
  </body>
</html>
`,
  },
  {
    path: "src/hello-starter.ts",
    content: `import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("hello-starter")
export class HelloStarter extends LitElement {
  static get styles() {
    return css\`
      :host {
        display: block;
      }

      * {
        box-sizing: border-box;
      }
    \`;
  }

  @property({ type: Number })
  private accessor count: number = 0;

  private increment() {
    this.count += 1;
  }

  protected render() {
    return html\`
      this is a simple starter demo. 
      <p><button @click=\${this
        .increment}>click</button> to increase this number <strong>\${this
        .count}</strong></p>
    \`;
  }
}
`,
  },
];

/** Validate a single project-directory name for `biu a <project-name>`. */
export function resolveProjectDir(
  projectName: string,
  cwd = process.cwd(),
): string {
  if (
    !projectName ||
    projectName.trim() !== projectName ||
    projectName === "." ||
    projectName === ".." ||
    isAbsolute(projectName) ||
    basename(projectName) !== projectName ||
    /[\\/\u0000-\u001f]/.test(projectName)
  ) {
    throw new Error("Project name must be a single relative directory name.");
  }

  const baseDir = resolve(cwd);
  const projectDir = resolve(baseDir, projectName);
  const relativePath = relative(baseDir, projectDir);
  if (
    !relativePath || relativePath.startsWith("..") || isAbsolute(relativePath)
  ) {
    throw new Error(
      "Project directory must stay within the current working directory.",
    );
  }
  return projectDir;
}

/** Create a minimal TypeScript + Lit project without overwriting existing files. */
export async function createLitProject(
  projectName: string,
  cwd = process.cwd(),
): Promise<string> {
  const projectDir = resolveProjectDir(projectName, cwd);
  if (existsSync(projectDir)) {
    throw new Error(`Cannot create project: ${projectName} already exists.`);
  }

  await mkdir(projectDir);
  try {
    await Promise.all(templateFiles.map(async ({ path, content }) => {
      const targetPath = resolve(projectDir, path);
      await mkdir(resolve(targetPath, ".."), { recursive: true });
      await writeFile(targetPath, content, "utf8");
    }));
    return projectDir;
  } catch (error) {
    await rm(projectDir, { recursive: true, force: true });
    throw error;
  }
}
