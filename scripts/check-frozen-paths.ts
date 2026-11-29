// 擋下動到凍結路徑的 PR。CLAUDE.md 寫的「禁止寫入」由這裡執行，
// 錯誤訊息直接說該怎麼改，agent 撞到時就知道往哪走。
//
// 用法：git diff --name-only --no-renames A B | tsx scripts/check-frozen-paths.ts
// FROZEN_EDIT_APPROVED=true 時只警告、不失敗（PR 加上 frozen-edit-approved 標籤）。
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export interface FrozenRule {
  prefix: string;
  why: string;
  fix: string;
}

export const APPROVAL_LABEL = "frozen-edit-approved";

export const FROZEN_RULES: readonly FrozenRule[] = [
  {
    prefix: "content/",
    why: "content/ 是凍結的歷史種子（≤2026-06-07），DB 才是唯一事實",
    fix: "新內容走 `npm run ingest:json -- <bundle>` 寫進 Supabase；不要改 content/",
  },
  {
    prefix: "Archive/",
    why: "Archive/ 是舊 Quartz 的封存區，全程禁寫",
    fix: "把變更放到現行目錄（ingest/、web/、supabase/、specs/）",
  },
  {
    prefix: "specs/001-db-schema/contracts/",
    why: "records.schema.ts 與 fixtures/ 是 Phase 0 凍結的跨層契約",
    fix: `契約要改先回報 Lead；同意後在 PR 加上 ${APPROVAL_LABEL} 標籤`,
  },
];

export interface Violation {
  file: string;
  rule: FrozenRule;
}

export function findViolations(files: readonly string[]): Violation[] {
  const violations: Violation[] = [];
  for (const raw of files) {
    const file = raw.trim();
    if (!file) continue;
    const rule = FROZEN_RULES.find((r) => file.startsWith(r.prefix));
    if (rule) violations.push({ file, rule });
  }
  return violations;
}

export function formatViolation(v: Violation, level: "error" | "warning"): string {
  return `::${level} file=${v.file}::${v.rule.why}。${v.rule.fix}`;
}

function main(): number {
  const files = readFileSync(0, "utf8").split("\n");
  const violations = findViolations(files);
  if (violations.length === 0) {
    console.log("沒有動到凍結路徑。");
    return 0;
  }
  const approved = process.env.FROZEN_EDIT_APPROVED === "true";
  const level = approved ? "warning" : "error";
  for (const v of violations) console.log(formatViolation(v, level));
  if (approved) {
    console.log(`PR 有 ${APPROVAL_LABEL} 標籤，以上 ${violations.length} 個檔案放行。`);
    return 0;
  }
  console.log(
    `${violations.length} 個檔案在凍結路徑內。若確實需要（例如 Lead 同意改契約），` +
      `在 PR 加上 ${APPROVAL_LABEL} 標籤後重跑。`,
  );
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = main();
}
