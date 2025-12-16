/**
 * Merge all extracted prompts and deduplicate
 */

import type { Prompt, PromptCollection, Category } from '../schema/prompt.schema'

function normalizePrompt(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\w\u4e00-\u9fa5\s]/g, '')
    .trim()
}

function calculateSimilarity(a: string, b: string): number {
  const aNorm = normalizePrompt(a)
  const bNorm = normalizePrompt(b)

  if (aNorm === bNorm) return 1

  // Simple word overlap similarity
  const aWords = new Set(aNorm.split(' ').filter(w => w.length > 2))
  const bWords = new Set(bNorm.split(' ').filter(w => w.length > 2))

  const intersection = [...aWords].filter(w => bWords.has(w)).length
  const union = new Set([...aWords, ...bWords]).size

  return union > 0 ? intersection / union : 0
}

function deduplicate(prompts: Prompt[], similarityThreshold = 0.85): Prompt[] {
  const result: Prompt[] = []
  const seenPrompts: string[] = []

  for (const prompt of prompts) {
    const normalized = normalizePrompt(prompt.prompt)

    // Check if we've seen a very similar prompt
    let isDupe = false
    for (const seen of seenPrompts) {
      if (calculateSimilarity(normalized, seen) >= similarityThreshold) {
        isDupe = true
        break
      }
    }

    if (!isDupe) {
      result.push(prompt)
      seenPrompts.push(normalized)
    }
  }

  return result
}

function groupByModel(prompts: Prompt[]): Record<string, Prompt[]> {
  const groups: Record<string, Prompt[]> = {}

  for (const prompt of prompts) {
    for (const model of prompt.models) {
      if (!groups[model]) {
        groups[model] = []
      }
      groups[model].push(prompt)
    }
  }

  return groups
}

function groupByCategory(prompts: Prompt[]): Record<string, Prompt[]> {
  const groups: Record<string, Prompt[]> = {}

  for (const prompt of prompts) {
    for (const category of prompt.categories) {
      if (!groups[category]) {
        groups[category] = []
      }
      groups[category].push(prompt)
    }
  }

  return groups
}

async function loadJsonSafe(path: string): Promise<Prompt[]> {
  try {
    return await Bun.file(path).json() as Prompt[]
  } catch {
    return []
  }
}

async function main() {
  const dataDir = '/Users/sharkqwy/src/snap-prompt/awesome-ai-image-prompts/data'

  // Load all extracted data
  console.log('Loading extracted data...')

  const dataSources = [
    { name: 'yaml-cases.json', path: `${dataDir}/yaml-cases.json` },
    { name: 'markdown-cases.json', path: `${dataDir}/markdown-cases.json` },
    { name: 'youmind-prompts.json', path: `${dataDir}/youmind-prompts.json` },
    { name: 'seedream-prompts.json', path: `${dataDir}/seedream-prompts.json` },
    { name: 'songguoxs-prompts.json', path: `${dataDir}/songguoxs-prompts.json` },
    { name: 'picotrex-prompts.json', path: `${dataDir}/picotrex-prompts.json` },
  ]

  const allPrompts: Prompt[] = []

  for (const source of dataSources) {
    const prompts = await loadJsonSafe(source.path)
    console.log(`  ${source.name}: ${prompts.length} prompts`)
    allPrompts.push(...prompts)
  }

  console.log(`\nTotal before dedup: ${allPrompts.length} prompts`)

  // Deduplicate
  console.log('Deduplicating...')
  const dedupedPrompts = deduplicate(allPrompts)
  console.log(`Total after dedup: ${dedupedPrompts.length} prompts`)
  console.log(`Removed ${allPrompts.length - dedupedPrompts.length} duplicates`)

  // Sort by title
  dedupedPrompts.sort((a, b) => a.title.localeCompare(b.title, 'zh'))

  // Generate statistics
  const stats = {
    total: dedupedPrompts.length,
    byModel: Object.fromEntries(
      Object.entries(groupByModel(dedupedPrompts))
        .map(([model, prompts]) => [model, prompts.length])
    ),
    byCategory: Object.fromEntries(
      Object.entries(groupByCategory(dedupedPrompts))
        .map(([cat, prompts]) => [cat, prompts.length])
        .sort((a, b) => (b[1] as number) - (a[1] as number))
    ),
    byTaskType: dedupedPrompts.reduce((acc, p) => {
      acc[p.taskType] = (acc[p.taskType] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    byLanguage: dedupedPrompts.reduce((acc, p) => {
      acc[p.language] = (acc[p.language] || 0) + 1
      return acc
    }, {} as Record<string, number>),
  }

  console.log('\n--- Statistics ---')
  console.log('By Model:', stats.byModel)
  console.log('By Task Type:', stats.byTaskType)
  console.log('By Language:', stats.byLanguage)
  console.log('Top Categories:', Object.entries(stats.byCategory).slice(0, 10))

  // Save main collection
  const collection: PromptCollection = {
    version: '1.0.0',
    totalCount: dedupedPrompts.length,
    lastUpdated: new Date().toISOString(),
    prompts: dedupedPrompts,
  }

  await Bun.write(
    `${dataDir}/prompts.json`,
    JSON.stringify(collection, null, 2)
  )
  console.log(`\nSaved to ${dataDir}/prompts.json`)

  // Save by model
  const byModel = groupByModel(dedupedPrompts)

  for (const [model, prompts] of Object.entries(byModel)) {
    const filename = `${dataDir}/by-model/${model}.json`
    await Bun.write(filename, JSON.stringify({
      model,
      count: prompts.length,
      prompts,
    }, null, 2))
    console.log(`Saved ${model}.json (${prompts.length} prompts)`)
  }

  // Save statistics
  await Bun.write(
    `${dataDir}/stats.json`,
    JSON.stringify(stats, null, 2)
  )
  console.log(`Saved stats.json`)
}

main().catch(console.error)
