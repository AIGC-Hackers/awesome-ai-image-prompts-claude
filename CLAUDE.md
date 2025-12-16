# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A curated collection of 1268 AI image prompts for GPT-4o, Nano Banana Pro, and Seedream 4.5. Prompts are extracted from multiple upstream GitHub repositories, deduplicated, and unified into a consistent schema.

## Commands

```bash
# Install dependencies
bun install

# Extract prompts from all sources
bun run extract:all

# Merge and deduplicate all extracted prompts
bun run merge

# Full build (extract + merge)
bun run build

# Run individual extractors
bun run extract:songguoxs   # GPT-4o prompts from songguoxs
bun run extract:youmind     # Nano Banana Pro from YouMind
bun run extract:seedream    # Seedream 4.5 prompts
bun run extract:yaml        # YAML-based cases
bun run extract:markdown    # Markdown-based cases

# Run a single script directly
bun run scripts/extract-picotrex-prompts.ts
```

## Architecture

### Data Pipeline

```
Upstream Repos → Extract Scripts → Source JSONs → Merge/Dedupe → prompts.json
```

1. **Extract scripts** (`scripts/extract-*.ts`) parse READMEs from upstream repos
2. Each extractor outputs a source-specific JSON (e.g., `songguoxs-prompts.json`)
3. **Merge script** (`scripts/merge-and-dedupe.ts`) combines all sources, removes duplicates (85% similarity threshold), and generates:
   - `data/prompts.json` - unified collection
   - `data/by-model/*.json` - grouped by AI model
   - `data/stats.json` - statistics

### Schema

All prompts follow the `Prompt` type in `schema/prompt.schema.ts`. Key fields:
- `id`: Unique identifier with source prefix (e.g., `songguoxs-gpt4o-828`)
- `models`: Array of supported models (`gpt-4o`, `nano-banana-pro`, `seedream-4`)
- `taskType`: `generation` | `reference` | `editing` | `multi-image` | `video`
- `isParameterized` / `arguments`: For Raycast Snippets-style templates

### Extraction Patterns

Extractors handle different README formats:
- **youmind/seedream**: `### No. X:` headers with `#### 📝 Prompt` code blocks
- **songguoxs**: `## 案例 X：` headers with `**提示词**` or `**中文提示词**` code blocks
- **picotrex**: `### 例 X:` headers with `**提示词:**` code blocks

### Adding New Sources

1. Create `scripts/extract-{source}-prompts.ts`
2. Parse README to extract: title, prompt text, images, author, source URL
3. Convert to `Prompt[]` using `schema/prompt.schema.ts` types
4. Output to `data/{source}-prompts.json`
5. Add to `dataSources` array in `merge-and-dedupe.ts`
6. Add npm script in `package.json`
