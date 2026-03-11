import {
  BedrockRuntimeClient,
  InvokeModelCommand,
  ConverseCommand
} from '@aws-sdk/client-bedrock-runtime'

/**
 * Pose information for building rich embedding text.
 */
export interface PoseEmbeddingInfo {
  englishName?: string | null
  sanskritName?: string | null
  description?: string | null
  benefits?: string | null
  difficulty?: string | null
  categories: string[]
  chakras: string[]
  props: string[]
  contraindications: string[]
}

/**
 * Parameters for building routine embedding text.
 */
export interface RoutineEmbeddingParams {
  name: string
  description?: string | null
  tags?: string[] | null
  level?: string | null
  poses?: PoseEmbeddingInfo[]
}

/**
 * Build a rich text representation of a routine for embedding.
 * Includes routine info AND all pose details for semantic matching.
 *
 * This is exported as a standalone function so it can be used by:
 * - BedrockService.generateRoutineEmbedding()
 * - Migration scripts
 * - Agents
 */
export function buildRoutineEmbeddingText(
  params: RoutineEmbeddingParams
): string {
  const parts: string[] = []

  // Routine basic info
  parts.push(`Routine: ${params.name}`)

  if (params.description) {
    parts.push(`Description: ${params.description}`)
  }

  if (params.level) {
    parts.push(`Level: ${params.level}`)
  }

  if (params.tags?.length) {
    parts.push(`Tags: ${params.tags.join(', ')}`)
  }

  // Pose information - this is key for semantic search
  if (params.poses?.length) {
    const posesParts = buildPosesEmbeddingParts(params.poses)
    parts.push(...posesParts)
  }

  return parts.join('. ')
}

/**
 * Helper function to build pose-related embedding text parts.
 */
function buildPosesEmbeddingParts(poses: PoseEmbeddingInfo[]): string[] {
  const parts: string[] = []
  const poseDescriptions: string[] = []

  // Collect all unique metadata
  const allCategories = new Set<string>()
  const allChakras = new Set<string>()
  const allProps = new Set<string>()
  const allContraindications = new Set<string>()
  const allBenefits: string[] = []

  for (const pose of poses) {
    poseDescriptions.push(formatPoseDescription(pose))
    collectPoseMetadata(
      pose,
      allCategories,
      allChakras,
      allProps,
      allContraindications,
      allBenefits
    )
  }

  parts.push(`Poses: ${poseDescriptions.join('; ')}`)

  if (allCategories.size > 0) {
    parts.push(`Pose categories: ${[...allCategories].join(', ')}`)
  }

  if (allChakras.size > 0) {
    parts.push(`Chakras: ${[...allChakras].join(', ')}`)
  }

  if (allProps.size > 0) {
    parts.push(`Props needed: ${[...allProps].join(', ')}`)
  }

  if (allContraindications.size > 0) {
    parts.push(`Contraindications: ${[...allContraindications].join(', ')}`)
  }

  if (allBenefits.length > 0) {
    const benefitsText = allBenefits.join(' ').slice(0, 1000)
    parts.push(`Benefits: ${benefitsText}`)
  }

  return parts
}

/**
 * Format a single pose description for embedding.
 */
function formatPoseDescription(pose: PoseEmbeddingInfo): string {
  const poseName = pose.englishName ?? pose.sanskritName ?? 'Unknown pose'
  let poseDesc = poseName

  if (pose.sanskritName && pose.englishName) {
    poseDesc += ` (${pose.sanskritName})`
  }

  if (pose.difficulty) {
    poseDesc += ` [${pose.difficulty}]`
  }

  return poseDesc
}

/**
 * Collect metadata from a pose into the provided sets/arrays.
 */
function collectPoseMetadata(
  pose: PoseEmbeddingInfo,
  categories: Set<string>,
  chakras: Set<string>,
  props: Set<string>,
  contraindications: Set<string>,
  benefits: string[]
): void {
  pose.categories.forEach(c => categories.add(c))
  pose.chakras.forEach(c => chakras.add(c))
  pose.props.forEach(p => props.add(p))
  pose.contraindications.forEach(c => contraindications.add(c))

  if (pose.benefits) {
    benefits.push(pose.benefits)
  }
}

export class BedrockService {
  private readonly client: BedrockRuntimeClient
  private readonly embeddingModel = 'amazon.titan-embed-text-v1'
  private readonly textModel: string

  constructor() {
    const region = process.env.AWS_REGION ?? 'us-west-2'

    // Allow configuring the text generation model via env var
    // Using cross-region inference prefix for Nova models
    this.textModel =
      process.env.BEDROCK_TEXT_MODEL ?? 'us.amazon.nova-lite-v1:0'

    // Let the SDK use the default credential provider chain
    // This automatically handles temporary credentials (including session token)
    // from Lambda IAM roles, environment variables, or instance profiles
    this.client = new BedrockRuntimeClient({ region })
  }

  /**
   * Generate an embedding vector for the given text using Amazon Titan.
   * Returns a 1536-dimensional vector.
   */
  async generateEmbedding(text: string): Promise<number[]> {
    const payload = {
      inputText: text.slice(0, 8000) // Titan has a ~8k char limit
    }

    const command = new InvokeModelCommand({
      modelId: this.embeddingModel,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(payload)
    })

    const response = await this.client.send(command)
    const responseBody = JSON.parse(new TextDecoder().decode(response.body))

    return responseBody.embedding as number[]
  }

  /**
   * Generate embedding for a routine with full context.
   * Includes routine info AND pose details for rich semantic matching.
   */
  async generateRoutineEmbedding(
    params: RoutineEmbeddingParams
  ): Promise<number[]> {
    const text = buildRoutineEmbeddingText(params)
    return this.generateEmbedding(text)
  }

  /**
   * Generate text using Amazon Nova or other configured text model.
   * Used for reasoning and content generation.
   * Uses ConverseCommand which is the recommended API for multi-turn conversations
   * and cross-region inference.
   */
  async generateText(prompt: string, maxTokens = 4096): Promise<string> {
    console.log(`[BedrockService] Using text model: ${this.textModel}`)

    // Use ConverseCommand which works better with cross-region inference
    const command = new ConverseCommand({
      modelId: this.textModel,
      messages: [
        {
          role: 'user',
          content: [{ text: prompt }]
        }
      ],
      inferenceConfig: {
        maxTokens,
        temperature: 0.7,
        topP: 0.9
      }
    })

    try {
      const response = await this.client.send(command)

      // ConverseCommand returns content in output.message.content
      const content = response.output?.message?.content
      if (content && content.length > 0) {
        const textContent = content[0]
        if ('text' in textContent && textContent.text) {
          return textContent.text
        }
      }
      return ''
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      console.error(`[BedrockService] Text generation failed: ${errorMessage}`)

      // Provide helpful message about model access
      if (
        errorMessage.includes('model identifier is invalid') ||
        errorMessage.includes('AccessDeniedException') ||
        errorMessage.includes('Model use case details')
      ) {
        throw new Error(
          `Bedrock model "${this.textModel}" is not available. ` +
            `Please enable text generation models in AWS Console > Bedrock > Model access. ` +
            `Or set BEDROCK_TEXT_MODEL env var to an enabled model.`
        )
      }
      throw error
    }
  }

  /**
   * Generate structured JSON using Titan Text.
   * Parses the response as JSON, with fallback error handling.
   */
  async generateJSON<T>(prompt: string, maxTokens = 4096): Promise<T | null> {
    const text = await this.generateText(prompt, maxTokens)

    // Extract JSON from the response (may have markdown code blocks)
    const jsonRegex = /```(?:json)?\s*([\s\S]*?)```/
    const jsonMatch = jsonRegex.exec(text)
    const jsonStr = jsonMatch?.[1]?.trim() ?? text.trim()

    try {
      return JSON.parse(jsonStr) as T
    } catch {
      console.error('[BedrockService] Failed to parse JSON:', jsonStr)
      return null
    }
  }

  /**
   * Validate if a query is related to yoga poses or routines.
   * Returns true if the query is on-topic, false otherwise.
   * Used to prevent off-topic queries from getting semantic search results.
   */
  async isYogaRelatedQuery(
    query: string,
    context: 'poses' | 'routines'
  ): Promise<boolean> {
    const trimmedQuery = query.trim()
    if (!trimmedQuery) {
      return false
    }

    const prompt = `You are a topic classifier for a yoga application. Your job is to determine if a user's query is related to yoga ${context}.

Valid topics for yoga ${context} include:
- Yoga poses, asanas, postures, stretches
- Physical benefits (flexibility, strength, balance, pain relief)
- Body parts and muscle groups
- Breathing, relaxation, meditation
- Yoga styles and difficulty levels
- Health conditions that yoga can help with
- Yoga equipment and props
- Chakras and energy
- Specific yoga routines, sequences, or flows

Invalid topics include:
- General knowledge questions unrelated to yoga
- Math, science, history, politics
- Technology, programming, coding
- Entertainment, sports (non-yoga)
- Personal advice unrelated to yoga practice
- Any harmful, inappropriate, or offensive content

User query: "${trimmedQuery}"

Is this query related to yoga ${context}? Respond with ONLY "yes" or "no".`

    try {
      const response = await this.generateText(prompt, 10)
      const answer = response.trim().toLowerCase()
      return answer === 'yes' || answer.startsWith('yes')
    } catch (error) {
      console.error('[BedrockService] Topic validation failed:', error)
      // Default to allowing the query if validation fails
      return true
    }
  }
}

// Singleton instance
let bedrockService: BedrockService | null = null

export function getBedrockService(): BedrockService {
  bedrockService ??= new BedrockService()
  return bedrockService
}
