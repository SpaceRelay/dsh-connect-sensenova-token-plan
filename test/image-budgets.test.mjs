/**
 * Image budget row sent to the host when the provider is registered.
 *
 * `llm-adapter-core.ts` imports runtime peers (pi-ai / dsh-llm / dsh-llm-pi-ai)
 * and cannot be imported by the offline suite, so this pins the source text:
 * the row must carry `requestImageBudgetCount` (20), matching the
 * `dsh-llm-pi-ai` default the host multiplies against the per-image byte cap.
 * Without it the host computes NaN and rejects image attachments.
 */
import { readFileSync } from "node:fs";
import { results, check, finish } from "./harness.mjs";

const source = readFileSync(new URL("../src/host/llm-adapter-core.ts", import.meta.url), "utf8");

const fnStart = source.indexOf("export function imageBudgets(");
const fnEnd = fnStart === -1 ? -1 : source.indexOf("\n}", fnStart);
const body = fnStart === -1 || fnEnd === -1 ? "" : source.slice(fnStart, fnEnd);

check("imageBudgets() exists", fnStart !== -1 && fnEnd !== -1, `start=${fnStart} end=${fnEnd}`);
check("imageBudgets() returns requestImageBudgetCount: 20",
  /requestImageBudgetCount:\s*20\b/.test(body), body.slice(0, 300));
check("imageBudgets() keeps the three original budget fields",
  /maxRequestImageBytes:\s*20_971_520\b/.test(body) &&
  /requestImagePixelBudget\b/.test(body) &&
  /requestImageMaxBytes:\s*1_048_576\b/.test(body), body.slice(0, 300));
check("the profile row spreads imageBudgets() so the count reaches the host",
  /\.\.\.imageBudgets\(requestImagePixelBudget\)/.test(source), "");
check("the JSDoc return shape names requestImageBudgetCount",
  /@returns \{\{maxRequestImageBytes: number, requestImageBudgetCount: number,/.test(source), "");

finish("image-budgets");
