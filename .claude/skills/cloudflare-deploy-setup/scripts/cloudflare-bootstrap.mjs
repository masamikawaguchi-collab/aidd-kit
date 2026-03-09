#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

function printUsage() {
  console.log(`Cloudflare bootstrap

Usage:
  node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs --project projects/YYYYMMDD_name [options]

Options:
  --project <path>           Target project directory.
  --worker <name>            Worker name. Default: derived from project name.
  --entry <path>             Worker entry file. Default: src/index.ts
  --assets-dir <path|none>   Static assets directory. Default: ./dist if it exists.
  --d1-mode <mode>           one of: none, auto, create. Default: auto
  --d1-binding <name>        D1 binding name. Default: DB
  --d1-name <name>           D1 database name. Default: <worker>-db
  --deploy-method <method>   github-actions, workers-builds, manual. Default: github-actions
  --live                     Run Cloudflare CLI checks and resource creation.
  --dry-run                  Show planned changes without writing files.
  --help                     Show this message.

Examples:
  node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs --project projects/20260309_sample --d1-mode auto
  node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs --project projects/20260309_sample --d1-mode create --live
`);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      continue;
    }

    const key = token.slice(2);
    if (["live", "dry-run", "help"].includes(key)) {
      args[key] = true;
      continue;
    }

    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }

    args[key] = next;
    i += 1;
  }
  return args;
}

function slugify(input) {
  const normalized = input
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized || "cloudflare-app";
}

function ensureDir(dirPath, dryRun, changes) {
  if (fs.existsSync(dirPath)) {
    return;
  }
  if (!changes.includes(`mkdir ${dirPath}`)) {
    changes.push(`mkdir ${dirPath}`);
  }
  if (!dryRun) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyIfMissing(source, destination, dryRun, changes) {
  if (fs.existsSync(destination)) {
    return;
  }
  if (!changes.includes(`copy ${destination}`)) {
    changes.push(`copy ${destination}`);
  }
  if (!dryRun) {
    fs.copyFileSync(source, destination);
  }
}

function writeIfChanged(filePath, content, dryRun, changes) {
  const current = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : null;
  if (current === content) {
    return;
  }
  const action = `${current === null ? "create" : "update"} ${filePath}`;
  if (!changes.includes(action)) {
    changes.push(action);
  }
  if (!dryRun) {
    fs.writeFileSync(filePath, content, "utf8");
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function readJsonc(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const withoutBlockComments = raw.replace(/\/\*[\s\S]*?\*\//g, "");
  const withoutLineComments = withoutBlockComments.replace(/^\s*\/\/.*$/gm, "");
  return JSON.parse(withoutLineComments);
}

function formatJson(data) {
  return `${JSON.stringify(data, null, 2)}\n`;
}

function todayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function detectAppName(projectDir) {
  return path.basename(projectDir).replace(/^\d{8}_/, "");
}

function commandExists(command) {
  try {
    execFileSync(command, ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function runNpx(args, cwd) {
  const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";
  return execFileSync(npxCommand, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function createStarterWorker(workerName) {
  return `export interface Env {
  APP_ENV?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    return Response.json({
      ok: true,
      worker: "${workerName}",
      env: env.APP_ENV ?? "development",
      path: url.pathname,
    });
  },
};
`;
}

function buildWranglerConfig({
  workerName,
  entry,
  compatibilityDate,
  assetsDir,
  d1Mode,
  d1Binding,
  d1Name,
  existingConfig,
  d1DatabaseId,
}) {
  const config = existingConfig ? JSON.parse(JSON.stringify(existingConfig)) : {};
  config.$schema = "./node_modules/wrangler/config-schema.json";
  config.name = workerName;
  config.main = entry;
  config.compatibility_date = config.compatibility_date || compatibilityDate;
  config.compatibility_flags = Array.isArray(config.compatibility_flags)
    ? Array.from(new Set([...config.compatibility_flags, "nodejs_compat"]))
    : ["nodejs_compat"];
  config.workers_dev = true;
  config.observability = { enabled: true };
  config.vars = { ...(config.vars || {}), APP_ENV: config.vars?.APP_ENV || "development" };

  if (assetsDir) {
    config.assets = {
      ...(config.assets || {}),
      directory: assetsDir,
      binding: config.assets?.binding || "ASSETS",
    };
  }

  if (d1Mode !== "none") {
    const d1Config = {
      binding: d1Binding,
      database_name: d1Name,
      migrations_dir: "./migrations",
    };

    if (d1Mode === "create" && d1DatabaseId) {
      d1Config.database_id = d1DatabaseId;
    } else if (existingConfig?.d1_databases?.[0]?.database_id) {
      d1Config.database_id = existingConfig.d1_databases[0].database_id;
    }

    config.d1_databases = [d1Config];
  } else {
    delete config.d1_databases;
  }

  config.env = {
    staging: {
      name: `${workerName}-staging`,
      vars: { APP_ENV: "staging" },
    },
    production: {
      name: workerName,
      workers_dev: false,
      vars: { APP_ENV: "production" },
    },
    ...(config.env || {}),
  };

  return config;
}

function updatePackageJson(packageJson, { workerName, d1Mode, d1Binding }) {
  const data = packageJson || {
    name: workerName,
    private: true,
    version: "0.0.0",
  };

  data.scripts = {
    ...(data.scripts || {}),
    "cf:dev": "npx wrangler dev",
    "cf:deploy": "npx wrangler deploy --env=\"\"",
    "cf:deploy:preview": "npx wrangler deploy --env=\"\"",
    "cf:deploy:production": "npx wrangler deploy --env production",
  };

  if (d1Mode !== "none") {
    data.scripts["cf:migrate:local"] = `npx wrangler d1 migrations apply ${d1Binding} --local`;
    data.scripts["cf:migrate:remote"] = `npx wrangler d1 migrations apply ${d1Binding} --remote`;
  }

  return data;
}

function replaceLine(content, pattern, replacement) {
  return pattern.test(content) ? content.replace(pattern, replacement) : content;
}

function sectionRange(content, heading) {
  const start = content.indexOf(heading);
  if (start === -1) {
    return null;
  }

  const nextHeadingIndex = content.indexOf("\n## ", start + heading.length);
  return {
    start,
    end: nextHeadingIndex === -1 ? content.length : nextHeadingIndex,
  };
}

function updateSectionField(content, heading, label, value) {
  const range = sectionRange(content, heading);
  if (!range) {
    return content;
  }

  const section = content.slice(range.start, range.end);
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^- ${escaped}:).*$`, "m");
  const updatedSection = section.replace(pattern, `$1 ${value}`);
  return `${content.slice(0, range.start)}${updatedSection}${content.slice(range.end)}`;
}

function markCheckbox(content, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^- \\[ \\] ${escaped}$`, "m");
  return content.replace(pattern, `- [x] ${label}`);
}

function updateDeploymentMarkdown(content, context) {
  let next = content;

  next = replaceLine(next, /^- 配備対象:.*$/m, "- 配備対象: Cloudflare Workers");
  next = replaceLine(next, /^- デプロイ方式:.*$/m, `- デプロイ方式: ${context.deployMethod}`);
  next = replaceLine(next, /^- 対象ブランチ:.*$/m, "- 対象ブランチ: main");
  next = replaceLine(
    next,
    /^- workers\.dev subdomain の扱い:.*$/m,
    "- workers.dev subdomain の扱い: account-level。案件ディレクトリからは変更不可"
  );

  next = updateSectionField(next, "## Workers / Pages", "Worker 名", context.workerName);
  next = updateSectionField(next, "## Workers / Pages", "エントリーポイント", context.entry);
  next = updateSectionField(
    next,
    "## Workers / Pages",
    "Assets 出力先",
    context.assetsDir ? context.assetsDir : "(未設定)"
  );
  next = updateSectionField(next, "## Workers / Pages", "Preview URL", "<worker>.<account-subdomain>.workers.dev");
  next = updateSectionField(next, "## Workers / Pages", "Production custom domain", "未設定");

  next = updateSectionField(next, "### D1", "利用するか", context.d1Mode === "none" ? "いいえ" : "はい");
  next = updateSectionField(next, "### D1", "Binding 名", context.d1Mode === "none" ? "-" : context.d1Binding);
  next = updateSectionField(next, "### D1", "Database 名", context.d1Mode === "none" ? "-" : context.d1Name);
  next = updateSectionField(
    next,
    "### D1",
    "Database ID の保管場所",
    context.d1Mode === "create" && context.d1DatabaseId
      ? `wrangler.jsonc / Cloudflare dashboard`
      : context.d1Mode === "auto"
        ? "wrangler.jsonc へ後で反映、または Cloudflare dashboard"
        : "-"
  );

  next = updateSectionField(next, "### R2", "利用するか", "いいえ");
  next = updateSectionField(next, "### KV", "利用するか", "いいえ");

  next = updateSectionField(next, "## CI/CD", "GitHub Actions workflow", ".github/workflows/cloudflare-projects.yml");
  next = updateSectionField(
    next,
    "## CI/CD",
    "必要な GitHub secrets",
    "CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN"
  );
  next = updateSectionField(
    next,
    "## CI/CD",
    "デプロイ前チェック",
    "wrangler whoami, .dev.vars, GitHub secrets, migrations"
  );

  next = replaceLine(
    next,
    /^- `CLOUDFLARE_ACCOUNT_ID`:.*$/m,
    "- `CLOUDFLARE_ACCOUNT_ID`: GitHub Actions secret 登録済み / 未登録"
  );
  next = replaceLine(
    next,
    /^- `CLOUDFLARE_API_TOKEN`:.*$/m,
    "- `CLOUDFLARE_API_TOKEN`: GitHub Actions secret 登録済み / 未登録"
  );
  next = replaceLine(next, /^- `\.dev\.vars`:.*$/m, "- `.dev.vars`: 作成済み / 未作成");
  next = replaceLine(
    next,
    /^- Cloudflare runtime secrets:.*$/m,
    "- Cloudflare runtime secrets: 登録済み / 未登録"
  );
  next = replaceLine(next, /^- 実値の保管場所:.*$/m, "- 実値の保管場所: パスワードマネージャー / Cloudflare / GitHub");
  next = replaceLine(next, /^- 最終更新日:.*$/m, `- 最終更新日: ${context.compatibilityDate}`);

  [
    "`wrangler.jsonc` を作成",
    "`.dev.vars.example` を作成",
    "`.dev.vars` をローカルで作成",
    "`migrations/` を作成",
    "`package.json` の Cloudflare scripts を整備",
  ].forEach((label) => {
    next = markCheckbox(next, label);
  });

  return next;
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printUsage();
  process.exit(0);
}

if (!args.project) {
  printUsage();
  fail("--project is required");
}

const dryRun = Boolean(args["dry-run"]);
const live = Boolean(args.live);
const d1Mode = args["d1-mode"] || "auto";

if (!["none", "auto", "create"].includes(d1Mode)) {
  fail("--d1-mode must be one of: none, auto, create");
}

if (d1Mode === "create" && !live) {
  fail("--d1-mode create requires --live");
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../");
const projectDir = path.resolve(process.cwd(), args.project);

if (!fs.existsSync(projectDir)) {
  fail(`Project directory not found: ${projectDir}`);
}

const appDir = path.join(projectDir, "output", "app");
const workingDir = path.join(projectDir, "working");
const deploymentDir = path.join(workingDir, "deployment");
const deploymentFile = path.join(deploymentDir, "cloudflare.md");
const srcDir = path.join(appDir, "src");
const packageFile = path.join(appDir, "package.json");
const wranglerFile = path.join(appDir, "wrangler.jsonc");
const localVarsFile = path.join(appDir, ".dev.vars");
const templateAppDir = path.join(repoRoot, "master", "templates", "project-template", "output", "app");
const templateDeploymentFile = path.join(
  repoRoot,
  "master",
  "templates",
  "project-template",
  "working",
  "deployment",
  "cloudflare.md"
);

const appName = detectAppName(projectDir);
const workerName = args.worker || slugify(appName);
const entry = args.entry || "src/index.ts";
const d1Binding = args["d1-binding"] || "DB";
const d1Name = args["d1-name"] || `${workerName}-db`;
const deployMethod = args["deploy-method"] || "github-actions";
const compatibilityDate = todayIsoDate();
const detectedAssetsDir = fs.existsSync(path.join(appDir, "dist")) ? "./dist" : null;
const assetsDir = args["assets-dir"] === "none" ? null : args["assets-dir"] || detectedAssetsDir;
const changes = [];

ensureDir(appDir, dryRun, changes);
ensureDir(srcDir, dryRun, changes);
ensureDir(deploymentDir, dryRun, changes);
ensureDir(path.join(appDir, "migrations"), dryRun, changes);

copyIfMissing(path.join(templateAppDir, "README.md"), path.join(appDir, "README.md"), dryRun, changes);
copyIfMissing(
  path.join(templateAppDir, ".dev.vars.example"),
  path.join(appDir, ".dev.vars.example"),
  dryRun,
  changes
);
copyIfMissing(path.join(templateAppDir, ".gitignore"), path.join(appDir, ".gitignore"), dryRun, changes);
copyIfMissing(
  path.join(templateAppDir, "wrangler.jsonc.example"),
  path.join(appDir, "wrangler.jsonc.example"),
  dryRun,
  changes
);
copyIfMissing(
  path.join(templateAppDir, "migrations", ".gitkeep"),
  path.join(appDir, "migrations", ".gitkeep"),
  dryRun,
  changes
);
copyIfMissing(templateDeploymentFile, deploymentFile, dryRun, changes);

if (!fs.existsSync(path.join(appDir, entry))) {
  ensureDir(path.dirname(path.join(appDir, entry)), dryRun, changes);
  writeIfChanged(path.join(appDir, entry), createStarterWorker(workerName), dryRun, changes);
}

if (!fs.existsSync(localVarsFile)) {
  const localVars = `APP_ENV=development
SESSION_SECRET=replace-with-random-value
API_KEY=replace-with-local-key
`;
  writeIfChanged(localVarsFile, localVars, dryRun, changes);
}

let existingPackage = null;
if (fs.existsSync(packageFile)) {
  existingPackage = readJson(packageFile);
}

const nextPackage = updatePackageJson(existingPackage, {
  workerName,
  d1Mode,
  d1Binding,
});
writeIfChanged(packageFile, formatJson(nextPackage), dryRun, changes);

let existingWrangler = null;
if (fs.existsSync(wranglerFile)) {
  existingWrangler = readJsonc(wranglerFile);
}

let d1DatabaseId = null;
let whoamiOutput = null;

if (live) {
  const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";
  if (!commandExists(npxCommand)) {
    fail("npx is required for --live mode");
  }

  try {
    whoamiOutput = runNpx(["wrangler", "whoami"], appDir);
  } catch (error) {
    fail(`wrangler whoami failed. Run 'npx wrangler login' first. ${error.stderr || error.message}`);
  }
}

if (live && d1Mode === "create") {
  try {
    const output = runNpx(["wrangler", "d1", "create", d1Name], appDir);
    const match = output.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    if (match) {
      d1DatabaseId = match[0];
    }
  } catch (error) {
    fail(`wrangler d1 create failed. ${error.stderr || error.message}`);
  }
}

const nextWrangler = buildWranglerConfig({
  workerName,
  entry,
  compatibilityDate,
  assetsDir,
  d1Mode,
  d1Binding,
  d1Name,
  existingConfig: existingWrangler,
  d1DatabaseId,
});
writeIfChanged(wranglerFile, formatJson(nextWrangler), dryRun, changes);

const deploymentContent = fs.existsSync(deploymentFile)
  ? fs.readFileSync(deploymentFile, "utf8")
  : fs.readFileSync(templateDeploymentFile, "utf8");
const nextDeployment = updateDeploymentMarkdown(deploymentContent, {
  workerName,
  entry,
  assetsDir,
  d1Mode,
  d1Binding,
  d1Name,
  d1DatabaseId,
  deployMethod,
  compatibilityDate,
});
writeIfChanged(deploymentFile, nextDeployment, dryRun, changes);

console.log(`Project: ${projectDir}`);
console.log(`Worker:  ${workerName}`);
console.log(`D1 mode: ${d1Mode}`);
console.log(`Live:    ${live ? "yes" : "no"}`);
console.log("");

if (whoamiOutput) {
  console.log("wrangler whoami");
  console.log(whoamiOutput.trim());
  console.log("");
}

if (changes.length === 0) {
  console.log("No changes needed.");
} else {
  console.log(dryRun ? "Planned changes:" : "Applied changes:");
  changes.forEach((change) => console.log(`- ${change}`));
}

console.log("");
console.log("Next steps:");
console.log("- Fill real secret values into output/app/.dev.vars on your local machine.");
console.log("- Register CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in GitHub Actions secrets.");
console.log("- If you use runtime secrets, run 'npx wrangler secret put <NAME>' per secret.");
console.log("- Keep preview on workers.dev, and use a custom domain for production if you need to hide the account subdomain.");
console.log("- Review working/deployment/cloudflare.md before the first deploy.");
