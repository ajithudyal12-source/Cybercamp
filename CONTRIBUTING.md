# Contributing to CyberCamp

Thank you for helping improve CyberCamp!

## Development Workflow

1. **Fork & Branch:** Create a feature or fix branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. **Install & Configure:**
   ```bash
   npm install
   cp .env.example .env.local
   ```
3. **Follow Modular Boundaries:**
   - Keep deterministic detection logic isolated under `src/services/engine/`.
   - Keep Zod validation schemas under `src/lib/validation/`.
   - Ensure AI explanations remain strictly explanatory (`src/services/engine/ai-explainer.ts`) and never override the deterministic `0–100` risk score.
   - Support both Supabase Cloud and Local Fallback storage modes (`src/lib/storage/`).
4. **Verify Before Opening a Pull Request:**
   ```bash
   npx tsc --noEmit
   npm run lint
   npm test
   npm run eval
   npm run build
   ```
5. **Commit Messages:** Use clear, imperative commit subjects (e.g., `Add Kannada UPI impersonation rules`, `Fix email prompt-injection sanitizer`).
