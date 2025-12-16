/**
 * Extract prompts from picotrex/Awesome-Nano-Banana-images README.md
 * Handles Nano Banana Pro cases
 */

import type { Prompt, ModelType, TaskType, Category, Language, OutputExample } from '../schema/prompt.schema'

type ExtractedCase = {
  number: number
  section: 'pro' | 'standard'
  title: string
  author: { name: string; url?: string }
  sourceUrl?: string
  prompts: string[]
  images: string[]
}

function inferTaskType(prompt: string, title: string): TaskType {
  const text = `${title} ${prompt}`.toLowerCase()
  if (text.includes('视频') || text.includes('video')) return 'video'
  if (text.includes('上传') || text.includes('参考') || text.includes('图像') || text.includes('photo') || text.includes('image')) return 'reference'
  return 'generation'
}

function inferCategories(title: string, prompt: string): Category[] {
  const categories: Category[] = []
  const text = `${title} ${prompt}`.toLowerCase()

  if (text.includes('3d') || text.includes('立体') || text.includes('微缩')) categories.push('3d-render')
  if (text.includes('写实') || text.includes('realistic') || text.includes('photo') || text.includes('逼真')) categories.push('photo-realistic')
  if (text.includes('动漫') || text.includes('anime') || text.includes('漫画')) categories.push('anime')
  if (text.includes('插画') || text.includes('illustration')) categories.push('illustration')
  if (text.includes('海报') || text.includes('poster')) categories.push('poster')
  if (text.includes('名片') || text.includes('card') || text.includes('卡片')) categories.push('card')
  if (text.includes('赛博') || text.includes('cyber')) categories.push('style-transfer')
  if (text.includes('风格')) categories.push('style-transfer')
  if (text.includes('人物') || text.includes('人像') || text.includes('portrait')) categories.push('portrait')
  if (text.includes('场景') || text.includes('scene')) categories.push('scene')
  if (text.includes('地图') || text.includes('map')) categories.push('infographic')
  if (text.includes('ui') || text.includes('界面') || text.includes('截图')) categories.push('ui-design')
  if (text.includes('商品') || text.includes('产品') || text.includes('product')) categories.push('product')
  if (text.includes('营销') || text.includes('广告') || text.includes('marketing')) categories.push('marketing')

  return categories.length > 0 ? categories : ['other']
}

function inferLanguage(prompt: string): Language {
  const hasZh = /[\u4e00-\u9fa5]/.test(prompt)
  const hasEn = /[a-zA-Z]{3,}/.test(prompt)
  if (hasZh && hasEn) return 'multi'
  if (hasZh) return 'zh'
  return 'en'
}

function parseAuthor(text: string): { name: string; url?: string } | undefined {
  const match = text.match(/by \[@?([^\]]+)\]\(([^)]+)\)/)
  if (match) {
    return { name: match[1], url: match[2] }
  }
  return undefined
}

function parsePicotrexReadme(content: string): ExtractedCase[] {
  const cases: ExtractedCase[] = []

  // Split by ### 例 X: pattern (Nano Banana Pro section)
  const proSectionMatch = content.match(/## 🍌 Nano Banana Pro 例子([\s\S]*?)(?=## 🖼️ Nano Banana 例子|$)/)
  if (proSectionMatch) {
    const proContent = proSectionMatch[1]
    const proCases = parseSection(proContent, 'pro')
    cases.push(...proCases)
  }

  return cases
}

function parseSection(content: string, section: 'pro' | 'standard'): ExtractedCase[] {
  const cases: ExtractedCase[] = []

  // Split by ### 例 X: pattern
  const sections = content.split(/^### 例 (\d+):/m)

  for (let i = 1; i < sections.length; i += 2) {
    const number = parseInt(sections[i], 10)
    const sectionContent = sections[i + 1]
    if (!sectionContent) continue

    // Extract title and author from first line - format: [Title](url)（by [@author](url)）
    const titleMatch = sectionContent.match(/^\s*\[([^\]]+)\]\(([^)]+)\)/)
    if (!titleMatch) continue

    const title = titleMatch[1].trim()
    const sourceUrl = titleMatch[2]
    const author = parseAuthor(sectionContent)

    // Extract prompts from code blocks after **提示词:**
    const prompts: string[] = []
    const promptMatches = sectionContent.matchAll(/\*\*提示词:\*\*\s*\n*```[^\n]*\n([\s\S]*?)```/g)
    for (const match of promptMatches) {
      const prompt = match[1].trim()
      if (prompt.length > 10) {
        prompts.push(prompt)
      }
    }

    // Extract images
    const images: string[] = []
    const imgMatches = sectionContent.matchAll(/<img src="([^"]+)"[^>]*>/g)
    for (const match of imgMatches) {
      const imgPath = match[1]
      if (imgPath.startsWith('images/')) {
        images.push(`https://raw.githubusercontent.com/picotrex/Awesome-Nano-Banana-images/main/${imgPath}`)
      } else {
        images.push(imgPath)
      }
    }

    if (prompts.length > 0) {
      cases.push({
        number,
        section,
        title,
        author: author || { name: 'Unknown' },
        sourceUrl,
        prompts,
        images,
      })
    }
  }

  return cases
}

function convertToPromptSchema(extracted: ExtractedCase[], repoName: string): Prompt[] {
  return extracted.map(e => {
    const mainPrompt = e.prompts[0]
    const taskType = inferTaskType(mainPrompt, e.title)
    const categories = inferCategories(e.title, mainPrompt)
    const language = inferLanguage(mainPrompt)

    const examples: OutputExample[] = e.images.map(url => ({ url }))
    const modelId = e.section === 'pro' ? 'nano-banana-pro' : 'nano-banana'

    return {
      id: `picotrex-${e.section}-${e.number}`,
      title: e.title,
      prompt: mainPrompt,
      promptNote: e.prompts.length > 1 ? `其他提示词变体:\n${e.prompts.slice(1).join('\n\n')}` : undefined,
      models: [modelId] as ModelType[],
      taskType,
      language,
      categories,
      coverImage: e.images[0],
      examples: examples.length > 0 ? examples : undefined,
      author: {
        name: e.author.name,
        url: e.author.url,
      },
      sources: [{
        repo: repoName,
        url: e.sourceUrl || `https://github.com/${repoName}`,
        license: 'CC BY 4.0',
      }],
      updatedAt: new Date().toISOString(),
    } as Prompt
  })
}

async function main() {
  const repoDir = '/Users/sharkqwy/src/snap-prompt/repos/nano-picotrex-images'
  const outputDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/data'

  console.log('Extracting from picotrex/Awesome-Nano-Banana-images...')

  const readmePath = `${repoDir}/README.md`
  const content = await Bun.file(readmePath).text()

  const extracted = parsePicotrexReadme(content)
  console.log(`  Parsed ${extracted.length} cases from README`)

  const prompts = convertToPromptSchema(extracted, 'picotrex/Awesome-Nano-Banana-images')

  // Filter to only pro cases 32-52
  const filteredPrompts = prompts.filter(p => {
    const match = p.id.match(/picotrex-pro-(\d+)/)
    if (match) {
      const num = parseInt(match[1], 10)
      return num >= 32 && num <= 52
    }
    return false
  })

  console.log(`  Filtered to ${filteredPrompts.length} Pro cases (32-52)`)

  const byLang = filteredPrompts.reduce((acc, p) => {
    acc[p.language] = (acc[p.language] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  console.log('  By language:', byLang)

  await Bun.write(
    `${outputDir}/picotrex-prompts.json`,
    JSON.stringify(filteredPrompts, null, 2)
  )
  console.log(`Saved to ${outputDir}/picotrex-prompts.json`)
}

main().catch(console.error)
