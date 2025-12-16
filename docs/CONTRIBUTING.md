# Contributing

Thanks for your interest in contributing to Awesome AI Image Prompts!

## Ways to Contribute

### 1. Submit a New Prompt

Create a YAML file following this format:

```yaml
title: Your Prompt Title
title_en: English Title
author: "@your_handle"
author_link: https://x.com/your_handle
source_links:
  - url: https://original-source-url
image: example.png
alt_text: Image description
alt_text_en: English image description
prompt: |
  Your prompt text here...
prompt_en: |
  English version of the prompt...
prompt_note: |
  Any usage notes or tips
reference_note: |
  Description of required input images (if any)
```

Submit via Pull Request to `cases/{next-id}/case.yml`

### 2. Add a New Source Repository

1. Create an extraction script in `scripts/`
2. Update `docs/SOURCES.md` with repository details
3. Run extraction and verify data quality
4. Submit a Pull Request

### 3. Improve Categorization

Help improve category inference by:
- Reporting miscategorized prompts
- Suggesting new categories
- Improving keyword detection in `scripts/`

## Schema Requirements

All prompts must include these required fields:

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `title` | string | Title in original language |
| `prompt` | string | The actual prompt text |
| `models` | ModelType[] | Supported AI models |
| `taskType` | TaskType | generation/editing/reference/multi-image/video |
| `language` | Language | Primary language code |
| `categories` | Category[] | Classification tags |
| `author` | Author | Original author info |
| `sources` | Source[] | Original repo/URL |
| `updatedAt` | string | ISO 8601 timestamp |

See [schema/prompt.schema.ts](../schema/prompt.schema.ts) for full type definitions.

## Quality Guidelines

- **Verify prompts work** before submitting
- **Include examples** when possible (images)
- **Credit original authors** accurately
- **Avoid duplicates** - check existing entries
- **Use appropriate categories** - be specific

## Code Style

- TypeScript for scripts
- Use `bun` as package manager
- Follow existing code patterns
- Add comments for complex logic

## Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `bun run build` to verify
5. Submit PR with clear description

## License

By contributing, you agree that your contributions will be licensed under the same license as this project (CC BY 4.0 for content, MIT for code).
