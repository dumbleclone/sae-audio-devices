// @module-tag unit
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = process.cwd();
const SCRIPT = resolve(ROOT, "scripts/env/env-file.sh");
const SECRET = "secret-1";

let dir: string;

/** A stub on PATH that writes its stdin to `<name>.in` and its args to `<name>.args`. */
const stub = (name: string) => {
  const path = join(dir, name);
  writeFileSync(
    path,
    `#!/bin/sh\ncat > "${path}.in"\necho "$@" > "${path}.args"\n`
  );
  chmodSync(path, 0o755);
};

const run = (...args: string[]) =>
  spawnSync("bash", [SCRIPT, ...args], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
  });

const file = () => join(dir, ".env.production");

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "env-file-"));
  writeFileSync(file(), `# GitHub prod\nA="${SECRET}"\n\nEMPTY=\nB='quoted'\n`);
});

afterEach(() => rmSync(dir, { force: true, recursive: true }));

describe("env-file.sh", () => {
  it("keys prints names only", () => {
    const result = run("keys", file());

    expect(result.status).toBe(0);
    expect(result.stdout).toBe("A\nEMPTY\nB\n");
    expect(result.stdout + result.stderr).not.toContain(SECRET);
  });

  it("check names the empty keys and exits 1", () => {
    const result = run("check", file());

    expect(result.status).toBe(1);
    expect(result.stdout).toBe("EMPTY\n");
    expect(result.stdout + result.stderr).not.toContain(SECRET);
  });

  it("check exits 0 when every key holds a value", () => {
    writeFileSync(file(), `A="${SECRET}"\n`);

    expect(run("check", file()).status).toBe(0);
  });

  it("copy puts the unquoted value on the clipboard and never echoes it", () => {
    stub("pbcopy");
    const result = run("copy", file(), "A");

    expect(result.status).toBe(0);
    expect(result.stdout).toBe("copied A\n");
    expect(result.stderr).not.toContain(SECRET);
    expect(readFileSync(join(dir, "pbcopy.in"), "utf8")).toBe(SECRET);
  });

  it("copy says it needs macOS where there is no pbcopy", () => {
    // A PATH holding only the folder: no pbcopy, however the machine is set up.
    const result = spawnSync("/bin/bash", [SCRIPT, "copy", file(), "A"], {
      encoding: "utf8",
      env: { ...process.env, PATH: dir },
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("pbcopy");
    expect(result.stderr).toContain("macOS");
    expect(result.stdout + result.stderr).not.toContain(SECRET);
  });

  it.each([
    ["gh-secret", "secret"],
    ["gh-var", "variable"],
  ])("%s pipes the value to gh %s set and never echoes it", (command, kind) => {
    stub("gh");
    const result = run(command, file(), "B", "prod");

    expect(result.status).toBe(0);
    expect(result.stdout + result.stderr).not.toContain("quoted");
    expect(readFileSync(join(dir, "gh.in"), "utf8")).toBe("quoted");
    expect(readFileSync(join(dir, "gh.args"), "utf8")).toBe(
      `${kind} set B --env prod\n`
    );
  });

  it.each([
    ["test", "exec wrangler secret put B --env test\n"],
    // prod is the top-level Worker in wrangler.jsonc: no `--env`.
    ["prod", "exec wrangler secret put B\n"],
  ])(
    "wrangler-secret on %s pipes the value to wrangler secret put and never echoes it",
    (environment, args) => {
      stub("pnpm");
      const result = run("wrangler-secret", file(), "B", environment);

      expect(result.status).toBe(0);
      expect(result.stdout + result.stderr).not.toContain("quoted");
      expect(readFileSync(join(dir, "pnpm.in"), "utf8")).toBe("quoted");
      expect(readFileSync(join(dir, "pnpm.args"), "utf8")).toBe(args);
    }
  );

  it("refuses a missing or empty key without a value in its message", () => {
    stub("pbcopy");

    expect(run("copy", file(), "NOPE").status).toBe(1);
    expect(run("copy", file(), "EMPTY").status).toBe(1);
  });
});

describe("env files", () => {
  const git = (...args: string[]) =>
    spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });

  it.each(["env/.env.production", "env/.env.test"])("%s is ignored", (path) => {
    expect(git("check-ignore", "-q", path).status).toBe(0);
  });

  it("only the example is tracked", () => {
    expect(git("ls-files", "env").stdout).toBe("env/.env.example\n");
  });
});
