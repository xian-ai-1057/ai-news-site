## 改了什麼

<!-- 一兩句話說明這個 PR 做了什麼、為什麼；對應的 Spec（specs/00X-*）請附上 -->

## 怎麼驗證

- [ ] root：`npm run typecheck`、`npm test` 通過
- [ ] 動到 `web/` 時：`cd web && npm run lint && npm run typecheck && npm test && npm run build` 通過
- [ ] 動到 `supabase/migrations/` 時：已在正式庫套用，或寫明套用步驟
- [ ] 沒有寫入 `content/`、`Archive/`，也沒有改 Phase 0 凍結的契約檔（CI `frozen-paths` 會擋；Lead 同意改契約時加 `frozen-edit-approved` 標籤）
