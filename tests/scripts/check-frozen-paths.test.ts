import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { findViolations } from "../../scripts/check-frozen-paths.ts";

test("凍結路徑內的檔案都會被抓到", () => {
  const files = [
    "content/AI日報-2026-05-13.md",
    "content/Articles/x.md",
    "Archive/quartz.config.ts",
    "specs/001-db-schema/contracts/records.schema.ts",
    "specs/001-db-schema/contracts/fixtures/a.json",
  ];
  assert.deepEqual(
    findViolations(files).map((v) => v.file),
    files,
  );
});

test("相鄰但不在凍結範圍的路徑放行", () => {
  const files = [
    "ingest/cli/index.ts",
    "web/app/page.tsx",
    "specs/001-db-schema/spec.md",
    "specs/007-structured-channel/contracts/bundle.ts",
    "tests/content/foo.test.ts",
    "contentful.md",
    "",
  ];
  assert.deepEqual(findViolations(files), []);
});

function run(stdin: string, approved: boolean) {
  return spawnSync(process.execPath, ["node_modules/.bin/tsx", "scripts/check-frozen-paths.ts"], {
    input: stdin,
    env: { ...process.env, FROZEN_EDIT_APPROVED: approved ? "true" : "" },
    encoding: "utf8",
    timeout: 30_000,
  });
}

test("CLI：違規 exit 1，訊息指向日常通道", () => {
  const result = run("content/AI日報-2026-05-13.md\n", false);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.ok(result.stdout.includes("::error file=content/AI日報-2026-05-13.md::"));
  assert.ok(result.stdout.includes("ingest:json"));
});

test("CLI：有核准標籤時只警告", () => {
  const result = run("specs/001-db-schema/contracts/records.schema.ts\n", true);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(result.stdout.includes("::warning "));
});

test("CLI：沒有違規 exit 0", () => {
  const result = run("ingest/cli/index.ts\n", false);
  assert.equal(result.status, 0, result.stdout + result.stderr);
});
