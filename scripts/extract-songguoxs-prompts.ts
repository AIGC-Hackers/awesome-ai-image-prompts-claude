/**
 * Extract prompts from songguoxs/gpt4o-image-prompts
 * Parses 100.md, 200.md, ..., 700.md files
 */

import type { Prompt, ModelType, TaskType, Category, Language, OutputExample } from '../schema/prompt.schema'

type ExtractedCase = {
  number: number
  title: string
  author?: { name: string; url?: string }
  prompts: string[]
  images: string[]
}

function inferTaskType(prompt: string): TaskType {
  const text = prompt.toLowerCase()
  if (text.includes('upload') || text.includes('photo') || text.includes('image') || text.includes('[图片]')) {
    return 'reference'
  }
  return 'generation'
}

function inferCategories(title: string, prompt: string): Category[] {
  const categories: Category[] = []
  const text = `${title} ${prompt}`.toLowerCase()

  // Style
  if (text.includes('3d') || text.includes('立体') || text.includes('模型')) categories.push('3d-render')
  if (text.includes('像素') || text.includes('pixel') || text.includes('8-bit')) categories.push('pixel-art')
  if (text.includes('漫画') || text.includes('comic') || text.includes('卡通') || text.includes('cartoon')) categories.push('anime')
  if (text.includes('油画') || text.includes('oil')) categories.push('illustration')
  if (text.includes('水彩') || text.includes('watercolor')) categories.push('watercolor')
  if (text.includes('刺绣') || text.includes('embroid')) categories.push('illustration')
  if (text.includes('霓虹') || text.includes('neon') || text.includes('glow')) categories.push('illustration')
  if (text.includes('realistic') || text.includes('写实') || text.includes('photo')) categories.push('photo-realistic')

  // Subject
  if (text.includes('logo') || text.includes('品牌') || text.includes('brand')) categories.push('marketing')
  if (text.includes('icon') || text.includes('图标')) categories.push('ui-design')
  if (text.includes('海报') || text.includes('poster')) categories.push('poster')
  if (text.includes('广告') || text.includes('ad')) categories.push('marketing')
  if (text.includes('emoji') || text.includes('表情')) categories.push('meme')
  if (text.includes('肖像') || text.includes('portrait') || text.includes('人物')) categories.push('portrait')
  if (text.includes('动物') || text.includes('animal')) categories.push('animal')
  if (text.includes('场景') || text.includes('scene') || text.includes('风景')) categories.push('scene')
  if (text.includes('食物') || text.includes('food') || text.includes('面包')) categories.push('food')
  if (text.includes('建筑') || text.includes('architecture') || text.includes('房子')) categories.push('architecture')
  if (text.includes('玩具') || text.includes('toy') || text.includes('公仔')) categories.push('merchandise')

  // Technique
  if (text.includes('文字') || text.includes('text') || text.includes('字母')) categories.push('text-rendering')
  if (text.includes('风格') || text.includes('style')) categories.push('style-transfer')

  return categories.length > 0 ? categories : ['other']
}

function parseAuthor(text: string): { name: string; url?: string } | undefined {
  // Pattern: (来源 [@xxx](url))
  const match = text.match(/来源\s*\[@?([^\]]+)\]\(([^)]+)\)/)
  if (match) {
    return {
      name: match[1],
      url: match[2],
    }
  }
  return undefined
}

function parseMarkdownFile(content: string, startNum: number): ExtractedCase[] {
  const cases: ExtractedCase[] = []

  // Split by ## 案例 X pattern
  const sections = content.split(/^## 案例 (\d+)：/m)

  for (let i = 1; i < sections.length; i += 2) {
    const number = parseInt(sections[i], 10)
    const sectionContent = sections[i + 1]
    if (!sectionContent) continue

    // Extract title and author from first line
    const firstLineMatch = sectionContent.match(/^([^(\n]+)(\s*\(来源[^)]+\))?/)
    if (!firstLineMatch) continue

    const title = firstLineMatch[1].trim()
    const author = parseAuthor(sectionContent)

    // Extract prompts from code blocks (match both **提示词** and **中文提示词**)
    const prompts: string[] = []
    const codeBlocks = sectionContent.matchAll(/\*\*(?:中文)?提示词[^*]*\*\*\s*\n*```[^\n]*\n([\s\S]*?)```/g)
    for (const block of codeBlocks) {
      const prompt = block[1].trim()
      if (prompt.length > 10) {
        prompts.push(prompt)
      }
    }

    // Extract images
    const images: string[] = []
    const imgMatches = sectionContent.matchAll(/<img src="([^"]+)"[^>]*>/g)
    for (const match of imgMatches) {
      // Convert relative path to raw GitHub URL
      const imgPath = match[1].replace('./', '')
      images.push(`https://raw.githubusercontent.com/songguoxs/gpt4o-image-prompts/main/${imgPath}`)
    }

    if (prompts.length > 0) {
      cases.push({
        number,
        title,
        author,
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
    const taskType = inferTaskType(mainPrompt)
    const categories = inferCategories(e.title, mainPrompt)

    // Detect language
    const hasZh = /[\u4e00-\u9fa5]/.test(mainPrompt)
    const hasEn = /[a-zA-Z]{3,}/.test(mainPrompt)
    const language: Language = hasZh && hasEn ? 'multi' : hasZh ? 'zh' : 'en'

    const examples: OutputExample[] = e.images.map(url => ({ url }))

    return {
      id: `songguoxs-gpt4o-${e.number}`,
      title: e.title,
      prompt: mainPrompt,
      promptNote: e.prompts.length > 1 ? `其他提示词变体:\n${e.prompts.slice(1).join('\n\n')}` : undefined,
      models: ['gpt-4o'] as ModelType[],
      taskType,
      language,
      categories,
      coverImage: e.images[0],
      examples: examples.length > 0 ? examples : undefined,
      author: e.author ? {
        name: e.author.name,
        url: e.author.url,
      } : { name: 'songguoxs' },
      sources: [{
        repo: repoName,
        url: e.author?.url || `https://github.com/${repoName}`,
        license: 'MIT',
      }],
      updatedAt: new Date().toISOString(),
    } as Prompt
  })
}

async function main() {
  const scratchDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/.scratch'
  const outputDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/data'
  const repoDir = `${scratchDir}/gpt4o-image-prompts`

  console.log('Extracting from songguoxs/gpt4o-image-prompts...')

  const mdFiles = ['100.md', '200.md', '300.md', '400.md', '500.md', '600.md', '700.md', 'README.md']
  const allCases: ExtractedCase[] = []

  for (const file of mdFiles) {
    const filePath = `${repoDir}/${file}`
    try {
      const content = await Bun.file(filePath).text()
      const startNum = parseInt(file.replace('.md', ''), 10)
      const cases = parseMarkdownFile(content, startNum)
      console.log(`  ${file}: ${cases.length} cases`)
      allCases.push(...cases)
    } catch (err) {
      console.log(`  ${file}: not found or error`)
    }
  }

  console.log(`  Total parsed: ${allCases.length} cases`)

  const prompts = convertToPromptSchema(allCases, 'songguoxs/gpt4o-image-prompts')

  // Stats
  const byLang = prompts.reduce((acc, p) => {
    acc[p.language] = (acc[p.language] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  console.log('  By language:', byLang)

  await Bun.write(
    `${outputDir}/songguoxs-prompts.json`,
    JSON.stringify(prompts, null, 2)
  )
  console.log(`Saved to ${outputDir}/songguoxs-prompts.json`)
}

main().catch(console.error)
