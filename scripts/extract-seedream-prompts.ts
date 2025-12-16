/**
 * Extract prompts from YouMind-OpenLab/awesome-seedream-4.5 README.md
 * Uses same format as youmind (### No. X: pattern)
 */

import type { Prompt, PromptArgument, ModelType, TaskType, Category, Language, OutputExample } from '../schema/prompt.schema'

type ExtractedPrompt = {
  number: number
  title: string
  description?: string
  prompt: string
  images: OutputExample[]
  author: { name: string; url?: string }
  sourceUrl?: string
  publishedAt?: string
  languages: string[]
  featured: boolean
  raycastFriendly: boolean
}

function extractArguments(prompt: string): PromptArgument[] {
  const args: PromptArgument[] = []
  const regex = /\{argument\s+name="([^"]+)"\s+default="([^"]*)"\}/g
  let match
  while ((match = regex.exec(prompt)) !== null) {
    args.push({ name: match[1], defaultValue: match[2] })
  }
  return args
}

function hasArguments(prompt: string): boolean {
  return /\{argument\s+name=/.test(prompt)
}

function inferTaskType(prompt: string, title: string): TaskType {
  const text = `${title} ${prompt}`.toLowerCase()
  if (text.includes('video') || text.includes('视频')) return 'video'
  if (text.includes('upload') || text.includes('reference') || text.includes('photo') || text.includes('image')) return 'reference'
  return 'generation'
}

function inferCategories(title: string, prompt: string): Category[] {
  const categories: Category[] = []
  const text = `${title} ${prompt}`.toLowerCase()

  if (text.includes('poster')) categories.push('poster')
  if (text.includes('travel') || text.includes('tourism')) categories.push('marketing')
  if (text.includes('fashion') || text.includes('sale')) categories.push('marketing')
  if (text.includes('science') || text.includes('education')) categories.push('infographic')
  if (text.includes('realistic') || text.includes('photo') || text.includes('hyper-realistic')) categories.push('photo-realistic')
  if (text.includes('cartoon') || text.includes('illustration') || text.includes('colorful')) categories.push('illustration')
  if (text.includes('3d')) categories.push('3d-render')
  if (text.includes('portrait') || text.includes('person') || text.includes('model')) categories.push('portrait')
  if (text.includes('food') || text.includes('recipe')) categories.push('food')
  if (text.includes('architecture') || text.includes('interior')) categories.push('architecture')
  if (text.includes('anime') || text.includes('漫画')) categories.push('anime')
  if (text.includes('text') || text.includes('typography')) categories.push('text-rendering')
  if (text.includes('product') || text.includes('e-commerce')) categories.push('product')

  return categories.length > 0 ? categories : ['other']
}

function mapLanguageCode(lang: string): Language {
  const map: Record<string, Language> = {
    'zh': 'zh', 'en': 'en', 'ja': 'ja', 'ko': 'ko', 'de': 'de', 'fr': 'fr', 'es': 'es',
  }
  return map[lang.toLowerCase()] || 'en'
}

function parseSeedreamReadme(content: string): ExtractedPrompt[] {
  const prompts: ExtractedPrompt[] = []

  // Split by ### No. X: pattern
  const sections = content.split(/^### No\. (\d+):/m)

  for (let i = 1; i < sections.length; i += 2) {
    const number = parseInt(sections[i], 10)
    const sectionContent = sections[i + 1]
    if (!sectionContent) continue

    // Extract title from first line
    const titleMatch = sectionContent.match(/^([^\n]+)/)
    if (!titleMatch) continue
    const title = titleMatch[1].trim()

    // Check badges
    const featured = sectionContent.includes('Featured-gold')
    const raycastFriendly = sectionContent.includes('Raycast_Friendly')

    // Extract language badges
    const langMatches = sectionContent.matchAll(/Language-(\w+)/g)
    const languages = [...langMatches].map(m => m[1].toLowerCase())

    // Extract description
    const descMatch = sectionContent.match(/#### 📖 Description\s*\n+([^#]+?)(?=####|$)/s)
    const description = descMatch?.[1]?.trim()

    // Extract prompt from code block
    const promptMatch = sectionContent.match(/#### 📝 Prompt\s*\n+```[^\n]*\n([\s\S]*?)```/)
    if (!promptMatch) continue
    const prompt = promptMatch[1].trim()

    // Extract images
    const images: OutputExample[] = []
    const imgMatches = sectionContent.matchAll(/<img src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>/g)
    for (const match of imgMatches) {
      images.push({ url: match[1], alt: match[2] })
    }

    // Extract author
    const authorMatch = sectionContent.match(/\*\*Author:\*\*\s*\[([^\]]+)\]\(([^)]+)\)/)
    const author = authorMatch
      ? { name: authorMatch[1], url: authorMatch[2] }
      : { name: 'Unknown' }

    // Extract source URL
    const sourceMatch = sectionContent.match(/\*\*Source:\*\*\s*\[.*?\]\(([^)]+)\)/)
    const sourceUrl = sourceMatch?.[1]

    // Extract published date
    const dateMatch = sectionContent.match(/\*\*Published:\*\*\s*([^\n]+)/)
    const publishedAt = dateMatch?.[1]?.trim()

    prompts.push({
      number,
      title,
      description,
      prompt,
      images,
      author,
      sourceUrl,
      publishedAt,
      languages: languages.length > 0 ? languages : ['en'],
      featured,
      raycastFriendly,
    })
  }

  return prompts
}

function convertToPromptSchema(extracted: ExtractedPrompt[], repoName: string): Prompt[] {
  return extracted.map(e => {
    const args = extractArguments(e.prompt)
    const isParameterized = args.length > 0
    const taskType = inferTaskType(e.prompt, e.title)
    const categories = inferCategories(e.title, e.prompt)
    const primaryLang = mapLanguageCode(e.languages[0] || 'en')

    return {
      id: `seedream-${e.number}`,
      title: e.title,
      description: e.description,
      prompt: e.prompt,
      models: ['seedream-4'] as ModelType[],
      taskType,
      language: primaryLang,
      categories,
      isParameterized,
      arguments: isParameterized ? args : undefined,
      coverImage: e.images[0]?.url,
      examples: e.images.length > 0 ? e.images : undefined,
      author: {
        name: e.author.name,
        url: e.author.url,
      },
      sources: [{
        repo: repoName,
        url: e.sourceUrl || `https://github.com/${repoName}`,
        license: 'CC BY 4.0',
      }],
      featured: e.featured || undefined,
      publishedAt: e.publishedAt,
      updatedAt: new Date().toISOString(),
    } as Prompt
  })
}

async function main() {
  const repoDir = '/Users/sharkqwy/src/snap-prompt/repos/seedream-4-5'
  const outputDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/data'

  console.log('Extracting from YouMind-OpenLab/awesome-seedream-4.5...')

  const readmePath = `${repoDir}/README.md`
  const content = await Bun.file(readmePath).text()

  const extracted = parseSeedreamReadme(content)
  console.log(`  Parsed ${extracted.length} prompts from README`)

  const prompts = convertToPromptSchema(extracted, 'YouMind-OpenLab/awesome-seedream-4.5')

  const parameterized = prompts.filter(p => p.isParameterized)
  console.log(`  ${parameterized.length} prompts have Raycast-style arguments`)

  const featured = prompts.filter(p => p.featured)
  console.log(`  ${featured.length} featured prompts`)

  await Bun.write(
    `${outputDir}/seedream-prompts.json`,
    JSON.stringify(prompts, null, 2)
  )
  console.log(`Saved to ${outputDir}/seedream-prompts.json`)
}

main().catch(console.error)
