// Usage: npm run juztin [optional instructions...]
// Pre-flight git checks, then launches Claude Code as the "juztin" agent.
const { execSync, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const git = (cmd) => execSync(`git ${cmd}`, { cwd: root, encoding: "utf8" }).trim();

// Load secrets from .env.juztin (gitignored) unless already in the environment
const envFile = path.join(root, ".env.juztin");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}

const instructions = process.argv.slice(2).join(" ").trim();

if (!instructions && !process.env.TTF_MCP_KEY) {
  console.error("TTF_MCP_KEY is not set. Put it in .env.juztin (gitignored) or your environment.");
  process.exit(1);
}

// Stop if any branch has uncommitted work
const dirty = git("status --porcelain");
if (dirty) {
  console.error(`Juztin stopped: uncommitted files on branch "${git("branch --show-current")}". Commit, stash or discard them, then re-run:\n\n${dirty}\n`);
  process.exit(1);
}

// Always start from an up-to-date main
try {
  if (git("branch --show-current") !== "main") git("checkout main");
  git("pull --ff-only");
} catch (e) {
  console.error(`Juztin stopped: could not update main.\n${e.message}`);
  process.exit(1);
}

const prompt = instructions
  ? `Instructions from the user (carry these out following your workflow; the Three to Focus task lookup is not needed): ${instructions}`
  : "Ask Three to Focus for the next task allocated to you, then plan, execute and raise a PR following your workflow.";

// Prompt goes first: --mcp-config is variadic and would swallow a trailing prompt
const args = [
  prompt,
  "--permission-mode", "auto",
  "--agent", "juztin",
  "--mcp-config", path.join(root, ".claude", "juztin.mcp.json"),
];

let r = spawnSync("claude", args, { cwd: root, stdio: "inherit" });
if (r.error && r.error.code === "ENOENT") {
  r = spawnSync("claude", args, { cwd: root, stdio: "inherit", shell: true });
}
process.exit(r.status ?? 1);
