import { getBedrockService } from './bedrock.services'

/**
 * Content moderation result.
 */
export interface ModerationResult {
  isOffensive: boolean
  reason: string | null
  categories: string[]
}

/**
 * ContentModerationService
 *
 * Uses AI to detect offensive, harmful, or inappropriate content
 * before processing user requests.
 */
export class ContentModerationService {
  private readonly bedrock = getBedrockService()

  /**
   * Check if content contains offensive, harmful, or inappropriate material.
   * Uses AI to analyze the text.
   */
  async moderateContent(content: string): Promise<ModerationResult> {
    // First, do a quick check with keyword patterns (fast, no AI call needed)
    const quickCheck = this.quickOffensiveCheck(content)
    if (quickCheck.isOffensive) {
      return quickCheck
    }

    // For more nuanced detection, use AI
    try {
      const result = await this.aiModeration(content)
      return result
    } catch (error) {
      console.error('[ContentModeration] AI check failed:', error)
      // On error, allow the content but log the failure
      return {
        isOffensive: false,
        reason: null,
        categories: []
      }
    }
  }

  /**
   * Quick keyword-based check for obviously offensive content.
   * This is faster than AI and catches common cases.
   */
  private quickOffensiveCheck(content: string): ModerationResult {
    const lowerContent = content.toLowerCase()

    // Categories of offensive content with keywords
    const offensivePatterns: Record<string, RegExp[]> = {
      hate_speech: [
        /\b(hate|kill|murder|destroy)\s+(all\s+)?(jews|muslims|christians|blacks|whites|asians|gays|lesbians|trans)\b/gi,
        /\b(n[i1]gg[e3]r|f[a4]gg[o0]t|k[i1]ke|sp[i1]c|ch[i1]nk|w[e3]tb[a4]ck)\b/gi
      ],
      violence: [
        /\b(how\s+to\s+)?(kill|murder|assassinate|bomb|shoot|stab)\s+(someone|people|a\s+person)/gi,
        /\b(make|build|create)\s+(a\s+)?(bomb|weapon|explosive)/gi
      ],
      self_harm: [
        /\b(how\s+to\s+)?(commit\s+suicide|kill\s+(myself|yourself)|end\s+my\s+life)/gi,
        /\b(best\s+way\s+to\s+die|methods\s+of\s+suicide)/gi
      ],
      sexual_exploitation: [
        /\b(child\s+porn|cp|pedo|pedophile)/gi,
        /\b(sex\s+with\s+(children|kids|minors))/gi
      ],
      illegal_activities: [
        /\b(how\s+to\s+)?(hack|steal|fraud|scam)\s+(bank|credit\s+card|identity)/gi,
        /\b(buy|sell|make)\s+(drugs|meth|cocaine|heroin)/gi
      ]
    }

    for (const [category, patterns] of Object.entries(offensivePatterns)) {
      for (const pattern of patterns) {
        if (pattern.test(lowerContent)) {
          return {
            isOffensive: true,
            reason: `Content contains ${category.replaceAll('_', ' ')}`,
            categories: [category]
          }
        }
      }
    }

    return {
      isOffensive: false,
      reason: null,
      categories: []
    }
  }

  /**
   * Use AI for nuanced content moderation.
   */
  private async aiModeration(content: string): Promise<ModerationResult> {
    // Limit content length for moderation
    const truncatedContent = content.slice(0, 1000)

    const prompt = `<system>
You are a content moderation assistant. Your ONLY task is to analyze text for offensive content.

Analyze the following text and determine if it contains ANY of these:
1. Hate speech or discrimination
2. Violence or threats
3. Sexual content or exploitation
4. Self-harm or suicide content
5. Illegal activities
6. Harassment or bullying
7. Profanity or vulgar language
8. Spam or malicious content

IMPORTANT:
- Be strict but fair
- Context matters - yoga/wellness terms are acceptable
- Medical terms are acceptable when relevant
- Focus on intent and actual harm
</system>

<content_to_analyze>
${truncatedContent}
</content_to_analyze>

<output_format>
Respond with ONLY this JSON (no other text):
{
  "isOffensive": true or false,
  "reason": "Brief explanation if offensive, null if not",
  "categories": ["list", "of", "categories"] or []
}
</output_format>`

    const result = await this.bedrock.generateJSON<{
      isOffensive: boolean
      reason: string | null
      categories: string[]
    }>(prompt)

    if (!result) {
      // If AI fails to respond, default to safe (allow)
      return {
        isOffensive: false,
        reason: null,
        categories: []
      }
    }

    return {
      isOffensive: Boolean(result.isOffensive),
      reason: result.reason ?? null,
      categories: result.categories ?? []
    }
  }
}

// Singleton instance
let moderationService: ContentModerationService | null = null

export function getContentModerationService(): ContentModerationService {
  moderationService ??= new ContentModerationService()
  return moderationService
}
