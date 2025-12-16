/**
 * Extract prompts from YAML-based repositories
 * Supports: jamez-bondos/awesome-gpt4o-images, JimmyLv/awesome-nano-banana, githubssg/awesome-nano-banana-images
 */

import { readdir } from 'node:fs/promises'
import { parse as parseYaml } from 'yaml'
import type { Prompt, ModelType, TaskType, Category, Language, Source } from '../schema/prompt.schema'

type YamlCase = {
  title: string
  title_en?: string
  author: string
  author_link?: string
  source_links?: { url: string }[]
  image?: string
  alt_text?: string
  alt_text_en?: string
  prompt: string
  prompt_en?: string
  prompt_note?: string
  prompt_note_en?: string
  reference_note?: string
  reference_note_en?: string
  submitter?: string
  submitter_link?: string
}

function parseAuthorHandle(author: string): { name: string; handle?: string } {
  const match = author.match(/^@?(.+)$/)
  if (match) {
    return {
      name: match[1],
      handle: author.startsWith('@') ? author : `@${author}`,
    }
  }
  return { name: author }
}

function inferTaskType(prompt: string, referenceNote?: string): TaskType {
  if (referenceNote && referenceNote.trim()) {
    return 'reference'
  }
  const editKeywords = ['转换', 'transform', '变成', 'change', '修改', 'edit', '替换', 'replace', '上传']
  const lowerPrompt = prompt.toLowerCase()
  if (editKeywords.some(kw => lowerPrompt.includes(kw.toLowerCase()))) {
    return 'editing'
  }
  return 'generation'
}

function inferCategories(title: string, prompt: string): Category[] {
  const categories: Category[] = []
  const text = `${title} ${prompt}`.toLowerCase()

  // Style
  if (text.includes('q版') || text.includes('chibi') || text.includes('3d')) categories.push('3d-render')
  if (text.includes('写实') || text.includes('realistic') || text.includes('photo')) categories.push('photo-realistic')
  if (text.includes('动漫') || text.includes('anime') || text.includes('漫画')) categories.push('anime')
  if (text.includes('插画') || text.includes('illustration')) categories.push('illustration')
  if (text.includes('水彩') || text.includes('watercolor')) categories.push('watercolor')
  if (text.includes('像素') || text.includes('pixel')) categories.push('pixel-art')

  // Subject
  if (text.includes('人物') || text.includes('人像') || text.includes('portrait') || text.includes('肖像')) categories.push('portrait')
  if (text.includes('角色') || text.includes('character')) categories.push('character')
  if (text.includes('产品') || text.includes('product') || text.includes('商品')) categories.push('product')
  if (text.includes('场景') || text.includes('scene')) categories.push('scene')
  if (text.includes('建筑') || text.includes('architecture')) categories.push('architecture')

  // Purpose
  if (text.includes('手办') || text.includes('figure') || text.includes('玩偶') || text.includes('公仔')) categories.push('merchandise')
  if (text.includes('海报') || text.includes('poster')) categories.push('poster')
  if (text.includes('卡片') || text.includes('card')) categories.push('card')
  if (text.includes('表情包') || text.includes('meme') || text.includes('emoji')) categories.push('meme')

  // Technique
  if (text.includes('风格转') || text.includes('style')) categories.push('style-transfer')
  if (text.includes('高清') || text.includes('upscale') || text.includes('high resolution')) categories.push('upscale')

  return categories.length > 0 ? categories : ['other']
}

function inferLanguage(prompt: string): Language {
  const hasZh = /[\u4e00-\u9fa5]/.test(prompt)
  const hasEn = /[a-zA-Z]{3,}/.test(prompt)
  if (hasZh && hasEn) return 'multi'
  if (hasZh) return 'zh'
  return 'en'
}

export async function extractYamlCases(
  casesDir: string,
  repoName: string,
  defaultModel: ModelType
): Promise<Prompt[]> {
  const prompts: Prompt[] = []
  const caseDirs = await readdir(casesDir)

  for (const caseId of caseDirs) {
    const casePath = `${casesDir}/${caseId}`
    const yamlPath = `${casePath}/case.yml`

    try {
      const yamlContent = await Bun.file(yamlPath).text()
      const data = parseYaml(yamlContent) as YamlCase

      const author = parseAuthorHandle(data.author)
      const taskType = inferTaskType(data.prompt, data.reference_note)
      const categories = inferCategories(data.title, data.prompt)
      const language = inferLanguage(data.prompt)

      const sources: Source[] = [{
        repo: repoName,
        url: data.source_links?.[0]?.url || `https://github.com/${repoName}/tree/main/cases/${caseId}`,
        filePath: `cases/${caseId}/case.yml`,
        license: 'CC BY 4.0',
      }]

      const prompt: Prompt = {
        id: `${repoName.split('/')[1]}-${caseId}`,
        title: data.title,
        titleEn: data.title_en,
        prompt: data.prompt.trim(),
        promptEn: data.prompt_en?.trim(),
        promptNote: data.prompt_note?.trim() || undefined,
        promptNoteEn: data.prompt_note_en?.trim() || undefined,
        referenceNote: data.reference_note?.trim() || undefined,
        referenceNoteEn: data.reference_note_en?.trim() || undefined,
        models: [defaultModel],
        taskType,
        language,
        categories,
        author: {
          name: author.name,
          handle: author.handle,
          url: data.author_link,
        },
        submitter: data.submitter ? {
          name: data.submitter,
          url: data.submitter_link,
        } : undefined,
        sources,
        coverImage: data.image ? `https://raw.githubusercontent.com/${repoName}/main/cases/${caseId}/${data.image}` : undefined,
        updatedAt: new Date().toISOString(),
      }

      // Add inputs if this is an editing/reference task
      if (taskType === 'editing' || taskType === 'reference') {
        prompt.inputs = [{
          role: taskType === 'reference' ? 'reference' : 'edit-target',
          description: data.reference_note || data.reference_note_en || 'Input image',
          required: true,
        }]
      }

      prompts.push(prompt)
    } catch (err) {
      console.error(`Failed to parse ${yamlPath}:`, err)
    }
  }

  return prompts
}

// Main execution
async function main() {
  const scratchDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/.scratch'
  const outputDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/data'

  const repos = [
    {
      name: 'jamez-bondos/awesome-gpt4o-images',
      dir: `${scratchDir}/awesome-gpt4o-images/cases`,
      model: 'gpt-4o' as ModelType,
    },
    {
      name: 'JimmyLv/awesome-nano-banana',
      dir: `${scratchDir}/awesome-nano-banana/cases`,
      model: 'nano-banana-pro' as ModelType,
    },
    {
      name: 'githubssg/awesome-nano-banana-images',
      dir: `${scratchDir}/awesome-nano-banana-images/cases`,
      model: 'nano-banana-pro' as ModelType,
    },
  ]

  const allPrompts: Prompt[] = []

  for (const repo of repos) {
    console.log(`Extracting from ${repo.name}...`)
    try {
      const prompts = await extractYamlCases(repo.dir, repo.name, repo.model)
      console.log(`  Found ${prompts.length} prompts`)
      allPrompts.push(...prompts)
    } catch (err) {
      console.error(`  Error: ${err}`)
    }
  }

  console.log(`\nTotal: ${allPrompts.length} prompts`)

  // Save to JSON
  await Bun.write(
    `${outputDir}/yaml-cases.json`,
    JSON.stringify(allPrompts, null, 2)
  )
  console.log(`Saved to ${outputDir}/yaml-cases.json`)
}

main().catch(console.error)
