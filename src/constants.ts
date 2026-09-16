// biu — constants & extension sets

// 从 package.json 自动提取版本号（bun build --compile 时会被静态内联）
import pkg from "../package.json";

export const VERSION = `🪴 biu v${pkg.version} — https://github.com/mindon/biu`;

export const USAGE = `
Usage:
  biu a <project-name>
  biu [options] [srcDir] [outDir]

Commands:
  a <project-name>      Create a TypeScript + Lit starter in a new directory
                        (refuses existing directories and unsafe paths)

Options:
  --watch              Watch mode
  --static <dir>       Static directory (default: ./static)
  --post-build <file>  Run .sh/.ts/.js script after build (receives outDir as $1)
  --serve [port]       Serve and watch static files and backend if provided (default port: 3000)
  --depends [mode]     Dependency handling (default: auto)
                         auto            Auto-detect and install missing deps
                         confirm         List deps and prompt y/n before install
                         json            Record to package.json (no install)
                         <file>.json     Record to <file>.json in package.json format
                         <file>.txt      Record to <file>.txt as package,version lines
  --build [outfile]    Self-compile to binary (default: ./biu)
  --force              Force rewrite output files even if they already exist
  --sourcemap          Emit external JavaScript source maps (*.js.map)
  --cdn-cache [dir]    Cache all referenced CDN URLs to local fs and rewrite
                       outputs to load them from <outDir>/cdn/. Default dir:
                       .biu-cache/cdn (persistent across builds).
  --offline            Never hit network; serve only from cache (warns on miss)
                       Implies --cdn-cache.
  -v, --version        Show version
  -h, --help           Show help
`;

/** 已由其他步骤处理的文件扩展名（JS/TS/HTML/CSS/SCSS 等） */
export const MANAGED_EXTS = new Set([
  ".ts",
  ".js",
  ".mts",
  ".mjs",
  ".html",
  ".htm",
  ".css",
  ".scss",
  ".sass",
]);

/** 常见的 HTML 静态资源扩展名 */
export const ASSET_EXTS = new Set([
  // 图片
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".svg",
  ".webp",
  ".avif",
  ".ico",
  ".bmp",
  // 字体
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  // 音视频
  ".mp3",
  ".ogg",
  ".wav",
  ".mp4",
  ".webm",
  ".ogv",
  // 3D / WebGL / WebXR
  ".glb",
  ".gltf",
  ".obj",
  ".fbx",
  ".stl",
  ".ply",
  ".usdz",
  ".draco",
  ".hdr",
  ".exr",
  ".ktx",
  ".ktx2",
  ".basis",
  ".dds",
  // 其他
  ".json",
  ".xml",
  ".csv",
  ".tsv",
  ".txt",
  ".pdf",
  ".wasm",
  ".map",
]);

// 通过环境变量 BIU_ASSET_EXTS 增加更多静态资源扩展名
// 格式：逗号或空格分隔，扩展名可带或不带点号前缀
// 例如：BIU_ASSET_EXTS="glb,gltf,hdr"
if (process.env.BIU_ASSETS_EXTS) {
  for (
    const raw of process.env.BIU_ASSET_EXTS?.split(/[\s,;]+/).filter(Boolean)
  ) {
    const ext = raw.startsWith(".")
      ? raw.toLowerCase()
      : `.${raw.toLowerCase()}`;
    ASSET_EXTS.add(ext);
  }
}

export const excludedRules = (() => {
  const rules = process.env.BIU_EXCLUDED;
  if (!rules) return;
  try {
    return new RegExp(rules, "i");
  } catch (err) {
    console.error(err);
  }
})();
