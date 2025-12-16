/**
 * Unified Prompt Schema for AI Image Generation/Editing
 *
 * Supports: gpt-image-1, Flux Kontext, Seedream 4.0, Nano Banana, Nano Banana Pro
 */

/** Supported AI models */
export type ModelType =
  | 'gpt-image-1'
  | 'gpt-4o'
  | 'flux-kontext'
  | 'seedream-4'
  | 'nano-banana'
  | 'nano-banana-pro'
  | 'gemini'
  | 'stable-diffusion'
  | 'other'

/** Task type - generation or editing */
export type TaskType =
  | 'generation'      // 纯文本生成图像
  | 'editing'         // 基于输入图像编辑
  | 'reference'       // 参考图风格/内容迁移
  | 'multi-image'     // 多图合成
  | 'video'           // 视频生成 (如 Veo3)

/** Language of the prompt */
export type Language = 'zh' | 'en' | 'ja' | 'ko' | 'de' | 'fr' | 'es' | 'multi'

/** Author information */
export type Author = {
  name: string
  /** Social media handle (e.g., @username) */
  handle?: string
  /** Avatar URL */
  avatar?: string
  /** Personal homepage or social profile URL */
  url?: string
}

/** Source reference for traceability */
export type Source = {
  /** Original repository */
  repo: string
  /** Direct URL to the original content */
  url: string
  /** File path within the repo (if applicable) */
  filePath?: string
  /** License of the original content */
  license?: string
}

/** Input image specification */
export type InputImage = {
  /** Role of this input image */
  role: 'reference' | 'edit-target' | 'style' | 'character' | 'composition' | 'other'
  /** Description of what this image should contain */
  description: string
  /** Whether this input is required or optional */
  required: boolean
  /** Example image URL (if available) */
  example?: string
}

/** Generated example */
export type OutputExample = {
  /** Image URL */
  url: string
  /** Alt text / description */
  alt?: string
}

/** Prompt argument for parameterized templates (Raycast Snippets style) */
export type PromptArgument = {
  /** Argument name */
  name: string
  /** Default value */
  defaultValue: string
  /** Description of what this argument is for */
  description?: string
}

/** Category taxonomy */
export type Category =
  // Style categories
  | 'style-transfer'       // 风格转换
  | 'photo-realistic'      // 写实摄影
  | 'illustration'         // 插画
  | 'anime'                // 动漫风格
  | '3d-render'            // 3D渲染
  | 'pixel-art'            // 像素艺术
  | 'watercolor'           // 水彩
  | 'sketch'               // 素描/线稿

  // Subject categories
  | 'portrait'             // 人像
  | 'character'            // 角色设计
  | 'product'              // 产品展示
  | 'scene'                // 场景
  | 'architecture'         // 建筑
  | 'food'                 // 美食
  | 'animal'               // 动物
  | 'landscape'            // 风景

  // Purpose categories
  | 'marketing'            // 营销/广告
  | 'social-media'         // 社交媒体
  | 'ui-design'            // UI设计
  | 'merchandise'          // 周边商品 (手办/贴纸等)
  | 'meme'                 // 表情包/梗图
  | 'infographic'          // 信息图
  | 'poster'               // 海报
  | 'card'                 // 卡片设计

  // Technique categories
  | 'text-rendering'       // 文字渲染
  | 'multi-view'           // 多视角
  | 'upscale'              // 高清放大
  | 'inpainting'           // 局部编辑
  | 'outpainting'          // 扩展画面
  | 'face-swap'            // 换脸
  | 'background-change'    // 换背景
  | 'color-grading'        // 调色

  // Other
  | 'other'

/**
 * Main Prompt Schema
 */
export type Prompt = {
  /** Unique identifier (auto-generated or from source) */
  id: string

  /** Title of the prompt / use case */
  title: string

  /** English title (for international users) */
  titleEn?: string

  /** Brief description of what this prompt does */
  description?: string

  /** English description */
  descriptionEn?: string

  /** The actual prompt text */
  prompt: string

  /** English version of the prompt */
  promptEn?: string

  /** Usage notes / tips for this prompt */
  promptNote?: string

  /** English usage notes */
  promptNoteEn?: string

  /** Supported/tested models */
  models: ModelType[]

  /** Primary task type */
  taskType: TaskType

  /** Primary language of the prompt */
  language: Language

  /** Categories/tags for classification */
  categories: Category[]

  /** Additional free-form tags */
  tags?: string[]

  /** Whether this prompt uses parameterized arguments (Raycast Snippets style) */
  isParameterized?: boolean

  /** Extracted arguments from the prompt template */
  arguments?: PromptArgument[]

  /** Input images specification (for editing/reference tasks) */
  inputs?: InputImage[]

  /** Notes about reference/input requirements */
  referenceNote?: string

  /** English reference notes */
  referenceNoteEn?: string

  /** Cover image / main example */
  coverImage?: string

  /** Output examples */
  examples?: OutputExample[]

  /** Original author */
  author: Author

  /** Submitter (if different from author) */
  submitter?: Author

  /** Source references for traceability */
  sources: Source[]

  /** Whether this is a featured/highlighted prompt */
  featured?: boolean

  /** Aspect ratio recommendation (e.g., "16:9", "1:1", "4:5") */
  aspectRatio?: string

  /** Complexity level (1-5) */
  complexity?: 1 | 2 | 3 | 4 | 5

  /** ISO 8601 date when the prompt was first published */
  publishedAt?: string

  /** ISO 8601 date when this record was created/updated */
  updatedAt: string
}

/**
 * Collection metadata
 */
export type PromptCollection = {
  version: string
  totalCount: number
  lastUpdated: string
  prompts: Prompt[]
}
