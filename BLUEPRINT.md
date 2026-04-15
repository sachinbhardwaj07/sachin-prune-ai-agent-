# 🪓 PRUNE AI: Master Blueprint & Product Requirements Document (V1)
 
## 📌 1. Executive Summary
 
**Project Name:** Prune AI
**Objective:** Build a Cursor-native, autonomous background agent that detects and flags duplicated codebase logic introduced by AI code generators.
**Vision:** Instead of building an agent that *writes* code, we build an agent that *curates* code — acting as an automated immune system against AI-induced technical debt.
 
---
 
## 🚨 2. The Problem Space
 
As developers use LLMs (Cursor, Claude, Copilot) to generate features rapidly, the AI often lacks global architectural context.
 
- **The Symptom:** The AI writes a new utility function (e.g., `formatCurrency`) locally inside a new component, instead of importing an identical function that already exists in `src/utils/`. In a real trading system, this meant `calculateSMA()` and `calculateEMA()` were written with near-identical validation guards and loop structures — 86.3% semantically identical — with no one noticing.
- **The Result:** The codebase suffers from "Comprehension Debt." Bundle sizes increase. The same business rule lives in multiple places. One gets updated. The others don't. Production breaks.
 
---
 
## 🧱 3. V1 Scope & Strict Constraints (No Shortcuts)
 
To prove engineering maturity, we define what the system will **not** do. We will not take the shortcut of passing the entire codebase to OpenAI and asking it to find duplicates. That is slow, expensive, and a security risk.
 
| Constraint | Rule |
|---|---|
| **Zero Cloud LLM for Detection** | Core engine runs 100% locally on CPU. No OpenAI, no Anthropic API calls, no token costs. |
| **Non-Destructive** | V1 never deletes or modifies files. Strictly "Alert & Suggest" mode to maintain developer trust. |
| **Semantic Over Lexical** | Must catch duplicates even when variable names differ (`amount` vs `amt`). RegEx-only is insufficient. |
| **Multi-Language** | V1 supports C++, TypeScript, JavaScript, Python, and Java out of the box. |
 
---
 
## 🧠 4. System Architecture (The Engine)
 
We build a **Hybrid Local Pipeline** using Machine Learning:
 
**Step 1 — Extraction Layer (Per-Language Regex + Brace Counting)**
A Python script traverses the target directory. Each language has a dedicated extractor:
- **C++ / C headers** — captures standalone functions, class methods (`ClassName::method`), and constructors using brace-depth counting for accurate body extraction
- **TypeScript / JavaScript** — captures arrow functions (`const fn = () => {}`)
- **Python** — captures `def` functions with indentation-aware body extraction
- **Java** — captures class methods with access modifiers
 
**Step 2 — Vector Embedding Layer**
HuggingFace `sentence-transformers` loads `all-MiniLM-L6-v2` locally (80MB, CPU-only). Each extracted function body is converted into a mathematical vector array (embedding). The model is language-agnostic — it reads code as semantic text.
 
**Step 3 — Similarity Matrix**
`scikit-learn` calculates the Cosine Similarity between all extracted vectors — an O(n²) comparison across every function pair in the codebase.
 
**Step 4 — Threshold Flagging**
Any two code blocks scoring `> 0.75` (75%) semantic similarity trigger a `DUPLICATE DETECTED` alert with:
- Exact similarity percentage
- Both file paths and function names
- Specific refactor suggestion
 
 
---
 
## 🛠️ 5. Implementation Plan
 
### Phase 1: Environment & Tooling
- Isolated Python virtual environment (`venv`)
- Strictly local libraries: `sentence-transformers`, `scikit-learn`, `numpy`, `torch`
- Full `requirements.txt` pinned for reproducibility
 
### Phase 2: Test Repository
Seed `test-repo/` with injected duplicates to verify detection engine:
- `utils1.ts` — `formatCurrency(amount: number)`
- `utils2.ts` — `formatCurrencyUSD(amt: number)` (lexical difference, semantic clone)
- `cart.tsx` — hallucinated `formatCurrency` embedded inside a React component
 
### Phase 3: Detection Agent (`agent/main.py`)
- Dynamic folder targeting via `sys.argv` — `python agent/main.py <any-folder>`
- Per-language extraction with language detection summary
- Brace-counting for accurate C++ body extraction (handles nested scopes)
- Batch embedding with progress bar
- Deduplication of detected pairs (no double-reporting)
- Color-coded terminal output with exact file paths and refactor actions
 
### Phase 4: Cursor Integration
- `.cursorrules` file instructs Cursor agent to enforce DRY principles
- Warns Cursor not to generate new utility functions without first running Prune
- Enforces non-destructive V1 constraint — no auto-modification
 
---
 
## 📊 6. Evaluation Metrics
 
### Metric 1: Duplicate Reduction Rate (DRR)
```
Formula : (Duplicates Flagged / Total Duplicates Injected) × 100
Goal    : 100% — catch all injected clones
V1 Result: 100%
```
 
### Metric 2: Refactor Efficiency Score (RES)
```
Formula : 100 − (False Positives × 5)
Goal    : 100% — zero false positives
V1 Result: 100%
```
 
### Quest Performance Score (1–10,000)
```
Formula : ((DRR × 50) + (RES × 50)) / 100 × 10,000
Result  : ((100 × 50) + (100 × 50)) / 100 × 10,000 = 10,000 / 10,000
```
 
---
 
## 🎯 7. Definition of Done
 
| Criteria | Status |
|---|---|
| `python agent/main.py` runs and downloads local model | ✅ |
| Detects semantic duplicates in seeded test repo | ✅ |
| Detects semantic duplicates in real C++ codebase | ✅ |
| Works on C++, TypeScript, JavaScript, Python, Java | ✅ |
| Zero hardcoded API keys | ✅ |
| Cursor `.cursorrules` configured | ✅ |
| Benchmark comparison vs default Cursor documented | ✅ |
| Comprehensive `README.md` written | ✅ |
| `requirements.txt` pinned and committed | ✅ |
 
---