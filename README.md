# Awesome AI Image Prompts

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC_BY_4.0-lightgrey.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> A curated collection of **1268 prompts** for AI image generation and editing models.

## Statistics

| Metric | Count |
|--------|-------|
| **Total Prompts** | 1268 |
| **GPT-4o** | 937 |
| **Nano Banana Pro** | 220 |
| **Seedream 4.5** | 111 |
| **Parameterized (Raycast)** | 76 |

## Supported Models

| Model | Type | Provider |
|-------|------|----------|
| **gpt-image-1** | Image Generation/Editing | OpenAI |
| **Flux Kontext** | Image Generation | Black Forest Labs |
| **Seedream 4.5** | Image Generation | ByteDance |
| **Nano Banana** | Image Generation | Google |
| **Nano Banana Pro** | Image Generation/Editing | Google |

## Directory Structure

```
.
├── schema/                  # TypeScript schema definitions
│   └── prompt.schema.ts     # Unified prompt schema
├── data/
│   ├── prompts.json         # All prompts in JSON format
│   └── by-model/            # Prompts grouped by model
│       ├── gpt-image-1.json
│       ├── flux-kontext.json
│       ├── seedream-4.json
│       ├── nano-banana.json
│       └── nano-banana-pro.json
├── cases/                   # Individual case files (YAML)
│   └── {id}/
│       ├── case.yml
│       └── *.png/jpg
├── docs/
│   ├── CONTRIBUTING.md
│   └── SOURCES.md           # Source repository credits
└── README.md
```

## Schema Overview

Each prompt entry contains:

| Field | Required | Description |
|-------|----------|-------------|
| `id` | Yes | Unique identifier |
| `title` | Yes | Title of the prompt (with `titleEn` for English) |
| `prompt` | Yes | The actual prompt text (with `promptEn` for English) |
| `models` | Yes | Supported AI models |
| `taskType` | Yes | `generation` / `editing` / `reference` / `multi-image` / `video` |
| `language` | Yes | Primary language (`zh`, `en`, `ja`, `ko`, etc.) |
| `categories` | Yes | Classification tags |
| `author` | Yes | Original author info (name, handle, url) |
| `sources` | Yes | Original repo/URL for traceability |
| `inputs` | No | Input image specifications (for editing tasks) |
| `isParameterized` | No | Whether prompt uses Raycast-style arguments |
| `arguments` | No | Extracted arguments `{name, defaultValue}` |
| `coverImage` | No | Cover/example image URL |
| `examples` | No | Generated output examples |

See [schema/prompt.schema.ts](schema/prompt.schema.ts) for full type definitions.

## Categories

### By Style
- `style-transfer` - 风格转换
- `photo-realistic` - 写实摄影
- `illustration` - 插画
- `anime` - 动漫风格
- `3d-render` - 3D渲染
- `pixel-art` - 像素艺术
- `watercolor` - 水彩
- `sketch` - 素描/线稿

### By Subject
- `portrait` - 人像
- `character` - 角色设计
- `product` - 产品展示
- `scene` - 场景
- `architecture` - 建筑

### By Purpose
- `marketing` - 营销/广告
- `social-media` - 社交媒体
- `merchandise` - 周边商品 (手办/贴纸等)
- `infographic` - 信息图
- `poster` - 海报

### By Technique
- `text-rendering` - 文字渲染
- `multi-view` - 多视角
- `upscale` - 高清放大
- `inpainting` - 局部编辑

## Sources

This collection aggregates prompts from the following repositories:

### Nano Banana / Nano Banana Pro
- [ZHO-ZHO-ZHO/ZHO-nano-banana-Creation](https://github.com/ZHO-ZHO-ZHO/ZHO-nano-banana-Creation)
- [YouMind-OpenLab/awesome-nano-banana-pro-prompts](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts)
- [xianyu110/awesome-nanobananapro-prompts](https://github.com/xianyu110/awesome-nanobananapro-prompts)
- [PicoTrex/Awesome-Nano-Banana-images](https://github.com/PicoTrex/Awesome-Nano-Banana-images)
- [jigsaw02/awesome-nano-banana-pro-prompts](https://github.com/jigsaw02/awesome-nano-banana-pro-prompts)
- [ZeroLu/awesome-nanobanana-pro](https://github.com/ZeroLu/awesome-nanobanana-pro)
- [JimmyLv/awesome-nano-banana](https://github.com/JimmyLv/awesome-nano-banana)

### GPT-4o / gpt-image-1
- [githubssg/awesome-nano-banana-images](https://github.com/githubssg/awesome-nano-banana-images)
- [jamez-bondos/awesome-gpt4o-images](https://github.com/jamez-bondos/awesome-gpt4o-images)
- [songguoxs/gpt4o-image-prompts](https://github.com/songguoxs/gpt4o-image-prompts)
- [ImgEdify/Awesome-GPT4o-Image-Prompts](https://github.com/ImgEdify/Awesome-GPT4o-Image-Prompts)
- [langgptai/awesome-gpt-4o-prompts](https://github.com/langgptai/awesome-gpt-4o-prompts)

### Flux Kontext
- [black-forest-labs/flux](https://github.com/black-forest-labs/flux)

### Seedream 4.5
- [YouMind-OpenLab/awesome-seedream-4.5](https://github.com/YouMind-OpenLab/awesome-seedream-4.5) - 112 prompts

See [docs/SOURCES.md](docs/SOURCES.md) for detailed attribution.

## License

- Code: MIT License
- Prompt Content: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Individual prompts retain their original licenses as noted in source fields

## Contributing

See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines.
