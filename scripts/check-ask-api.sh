#!/usr/bin/env bash
# Smoke-checks the Ask and AI settings endpoints against a running `wrangler pages dev`.
# Usage: ADMIN_PASSWORD=... scripts/check-ask-api.sh [base_url]
set -u
BASE="${1:-http://127.0.0.1:8788}"
pass=0; fail=0
check() { if [ "$2" = "$3" ]; then echo "PASS $1"; pass=$((pass+1)); else echo "FAIL $1 (expected $3, got $2)"; fail=$((fail+1)); fi; }
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

check "API-01 ask without AI settings falls back" "$(curl -s -X POST "$BASE/api/ask" -H 'Content-Type: application/json' -d '{"messages":[{"role":"user","content":"hi"}]}')" '{"fallback":true}'
check "API-02 settings need admin" "$(code "$BASE/api/ai-settings")" 401
check "API-03 settings reject wrong password" "$(code -H 'Authorization: Bearer nope' "$BASE/api/ai-settings")" 401
AUTH="Authorization: Bearer ${ADMIN_PASSWORD:?set ADMIN_PASSWORD}"
# Independent of earlier runs: no model means AI cannot be turned on, whether or not a key is saved.
check "API-04 turning AI on without a model is refused" "$(code -X PUT -H "$AUTH" -H 'Content-Type: application/json' -d '{"model":"","enabled":true}' "$BASE/api/ai-settings")" 400
check "API-05 save key + model, key never returned" "$(curl -s -X PUT -H "$AUTH" -H 'Content-Type: application/json' -d '{"apiKey":"sk-or-test-9999","model":"x:free","enabled":false,"extraPrompt":""}' "$BASE/api/ai-settings")" '{"model":"x:free","enabled":false,"extraPrompt":"","hasKey":true,"keyHint":"…9999"}'
check "API-06 empty key on save keeps the old key" "$(curl -s -X PUT -H "$AUTH" -H 'Content-Type: application/json' -d '{"apiKey":"","model":"y:free","enabled":false,"extraPrompt":""}' "$BASE/api/ai-settings" | grep -o '"keyHint":"[^"]*"')" '"keyHint":"…9999"'
check "API-07 ask with AI off still falls back" "$(curl -s -X POST "$BASE/api/ask" -H 'Content-Type: application/json' -d '{"messages":[{"role":"user","content":"hi"}]}')" '{"fallback":true}'
check "API-08 model list needs admin" "$(code "$BASE/api/ai-models")" 401
check "API-09 model list has the free router (needs internet)" "$(curl -s -H "$AUTH" "$BASE/api/ai-models" | grep -o '"id":"openrouter/free"')" '"id":"openrouter/free"'
echo "$pass passed, $fail failed"; [ "$fail" -eq 0 ]
