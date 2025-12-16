/**
 * Extract prompts from Markdown-based repositories
 * Supports: ZHO-ZHO-ZHO/ZHO-nano-banana-Creation, xianyu110/awesome-nanobananapro-prompts
 */

import type { Prompt, ModelType, TaskType, Category, Language, Source } from '../schema/prompt.schema'

type ExtractedCase = {
  title: string
  prompt: string
  promptEn?: string
  imageUrl?: string
  sourceUrl?: string
  videoUrl?: string
  steps?: string[]
}

function inferTaskType(prompt: string, title: string): TaskType {
  const text = `${title} ${prompt}`.toLowerCase()
  const videoKeywords = ['视频', 'video', 'veo', '短片']
  const editKeywords = ['转换', 'transform', '变成', 'change', '修改', 'edit', '替换', 'replace', '上传', '照片', 'photo', '图片']
  const multiImageKeywords = ['多图', '组合', '合成', '融合']

  if (videoKeywords.some(kw => text.includes(kw))) return 'video'
  if (multiImageKeywords.some(kw => text.includes(kw))) return 'multi-image'
  if (editKeywords.some(kw => text.includes(kw))) return 'editing'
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
  if (text.includes('线稿') || text.includes('sketch')) categories.push('sketch')

  // Subject
  if (text.includes('人物') || text.includes('人像') || text.includes('portrait') || text.includes('肖像')) categories.push('portrait')
  if (text.includes('角色') || text.includes('character')) categories.push('character')
  if (text.includes('产品') || text.includes('product') || text.includes('商品')) categories.push('product')
  if (text.includes('场景') || text.includes('scene')) categories.push('scene')
  if (text.includes('建筑') || text.includes('architecture') || text.includes('建模')) categories.push('architecture')

  // Purpose
  if (text.includes('手办') || text.includes('figure') || text.includes('玩偶') || text.includes('公仔') || text.includes('乐高') || text.includes('芭比')) categories.push('merchandise')
  if (text.includes('海报') || text.includes('poster')) categories.push('poster')
  if (text.includes('卡片') || text.includes('card')) categories.push('card')
  if (text.includes('广告') || text.includes('ad')) categories.push('marketing')
  if (text.includes('ui') || text.includes('界面')) categories.push('ui-design')

  // Technique
  if (text.includes('风格转') || text.includes('style')) categories.push('style-transfer')
  if (text.includes('高清') || text.includes('upscale') || text.includes('high resolution') || text.includes('修复')) categories.push('upscale')
  if (text.includes('换背景') || text.includes('背景')) categories.push('background-change')
  if (text.includes('文字') || text.includes('text') || text.includes('字体')) categories.push('text-rendering')

  return categories.length > 0 ? categories : ['other']
}

function inferLanguage(prompt: string): Language {
  const hasZh = /[\u4e00-\u9fa5]/.test(prompt)
  const hasEn = /[a-zA-Z]{3,}/.test(prompt)
  if (hasZh && hasEn) return 'multi'
  if (hasZh) return 'zh'
  return 'en'
}

function extractZhoPrompts(content: string): ExtractedCase[] {
  const cases: ExtractedCase[] = []

  // Split by ## headers (level 2) to get individual cases
  const sections = content.split(/^## (?=\d|1️⃣|2️⃣|3️⃣|4️⃣|5️⃣|6️⃣|7️⃣|8️⃣|9️⃣|🔟)/m)

  for (const section of sections.slice(1)) {
    // Extract title from first line
    const titleMatch = section.match(/^(.+?)(?:\n|$)/)
    if (!titleMatch) continue

    const title = titleMatch[1]
      .replace(/^\d+️⃣\s*/, '')
      .replace(/^(\d+)\s*/, '')
      .trim()

    // Extract prompts from code blocks
    const codeBlocks = section.match(/```[\s\S]*?```/g)
    if (!codeBlocks || codeBlocks.length === 0) continue

    const prompts = codeBlocks.map(block =>
      block.replace(/```\n?/g, '').trim()
    ).filter(p => p.length > 10)

    if (prompts.length === 0) continue

    // Extract image URLs
    const imageMatch = section.match(/<img[^>]+src="([^"]+)"/)
    const imageUrl = imageMatch?.[1]

    // Extract source URL
    const sourceMatch = section.match(/\[我的原帖\]\((https:\/\/[^)]+)\)/)
    const sourceUrl = sourceMatch?.[1]

    // Extract video URL if present
    const videoMatch = section.match(/https:\/\/github\.com\/user-attachments\/assets\/[a-f0-9-]+/)
    const videoUrl = videoMatch?.[0]

    // If multiple prompts (steps), combine or list them
    const mainPrompt = prompts[0]
    const steps = prompts.length > 1 ? prompts : undefined

    cases.push({
      title,
      prompt: mainPrompt,
      imageUrl,
      sourceUrl,
      videoUrl,
      steps,
    })
  }

  return cases
}

function extractXianyuPrompts(content: string): ExtractedCase[] {
  const cases: ExtractedCase[] = []

  // Split by ### or #### headers
  const sections = content.split(/^#{3,4}\s+\d+\.\s+/m)

  for (const section of sections.slice(1)) {
    const titleMatch = section.match(/^(.+?)(?:\n|$)/)
    if (!titleMatch) continue

    const title = titleMatch[1].trim()

    // Extract prompts from code blocks
    const codeBlocks = section.match(/```[\s\S]*?```/g)
    if (!codeBlocks || codeBlocks.length === 0) continue

    const prompts = codeBlocks.map(block =>
      block.replace(/```\n?/g, '').trim()
    ).filter(p => p.length > 10)

    if (prompts.length === 0) continue

    // Extract image URLs
    const imageMatch = section.match(/!\[[^\]]*\]\(([^)]+)\)/)
    const imageUrl = imageMatch?.[1]

    cases.push({
      title,
      prompt: prompts[0],
      imageUrl,
    })
  }

  return cases
}

async function extractFromZho(): Promise<Prompt[]> {
  const readmePath = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/.scratch/ZHO-nano-banana-Creation/README.md'
  const content = await Bun.file(readmePath).text()
  const cases = extractZhoPrompts(content)

  return cases.map((c, i) => {
    const taskType = inferTaskType(c.prompt, c.title)
    const categories = inferCategories(c.title, c.prompt)
    const language = inferLanguage(c.prompt)

    return {
      id: `zho-nano-banana-${i + 1}`,
      title: c.title,
      prompt: c.prompt,
      models: ['nano-banana-pro'] as ModelType[],
      taskType,
      language,
      categories,
      author: {
        name: 'ZHO_ZHO_ZHO',
        handle: '@ZHO_ZHO_ZHO',
        url: 'https://x.com/ZHO_ZHO_ZHO',
      },
      sources: [{
        repo: 'ZHO-ZHO-ZHO/ZHO-nano-banana-Creation',
        url: c.sourceUrl || 'https://github.com/ZHO-ZHO-ZHO/ZHO-nano-banana-Creation',
        license: 'CC BY 4.0',
      }],
      coverImage: c.imageUrl,
      inputs: taskType !== 'generation' ? [{
        role: 'edit-target' as const,
        description: '输入图片',
        required: true,
      }] : undefined,
      updatedAt: new Date().toISOString(),
    } as Prompt
  })
}

async function extractFromXianyu(): Promise<Prompt[]> {
  const readmePath = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/.scratch/awesome-nanobananapro-prompts/README.md'
  const content = await Bun.file(readmePath).text()
  const cases = extractXianyuPrompts(content)

  return cases.map((c, i) => {
    const taskType = inferTaskType(c.prompt, c.title)
    const categories = inferCategories(c.title, c.prompt)
    const language = inferLanguage(c.prompt)

    return {
      id: `xianyu-nanobananapro-${i + 1}`,
      title: c.title,
      prompt: c.prompt,
      models: ['nano-banana-pro'] as ModelType[],
      taskType,
      language,
      categories,
      author: {
        name: 'xianyu110',
        handle: '@xianyu110',
        url: 'https://github.com/xianyu110',
      },
      sources: [{
        repo: 'xianyu110/awesome-nanobananapro-prompts',
        url: 'https://github.com/xianyu110/awesome-nanobananapro-prompts',
        license: 'MIT',
      }],
      coverImage: c.imageUrl,
      inputs: taskType !== 'generation' ? [{
        role: 'edit-target' as const,
        description: '输入图片',
        required: true,
      }] : undefined,
      updatedAt: new Date().toISOString(),
    } as Prompt
  })
}

async function main() {
  const outputDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/data'
  const allPrompts: Prompt[] = []

  console.log('Extracting from ZHO-ZHO-ZHO/ZHO-nano-banana-Creation...')
  try {
    const zhoPrompts = await extractFromZho()
    console.log(`  Found ${zhoPrompts.length} prompts`)
    allPrompts.push(...zhoPrompts)
  } catch (err) {
    console.error('  Error:', err)
  }

  console.log('Extracting from xianyu110/awesome-nanobananapro-prompts...')
  try {
    const xianyuPrompts = await extractFromXianyu()
    console.log(`  Found ${xianyuPrompts.length} prompts`)
    allPrompts.push(...xianyuPrompts)
  } catch (err) {
    console.error('  Error:', err)
  }

  console.log(`\nTotal: ${allPrompts.length} prompts`)

  await Bun.write(
    `${outputDir}/markdown-cases.json`,
    JSON.stringify(allPrompts, null, 2)
  )
  console.log(`Saved to ${outputDir}/markdown-cases.json`)
}

main().catch(console.error)
