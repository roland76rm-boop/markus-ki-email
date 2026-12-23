import Anthropic from '@anthropic-ai/sdk'
import { BASE_CATEGORIES, makeCategory } from '@/lib/categories'
import { Category } from '@/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// Dynamic category registry (in-memory; reset on cold start)
const customCategories: Map<string, Category> = new Map()

export function getCustomCategories(): Category[] {
  return Array.from(customCategories.values())
}

export function getAllCategories(): Category[] {
  return [...BASE_CATEGORIES, ...getCustomCategories()]
}

interface CategorizeResult {
  categoryId: string
  categoryName: string
  isNew: boolean
  newCategory?: Category
  summary: string
  priority: 'high' | 'medium' | 'low'
}

export async function categorizeEmail(
  from: string,
  subject: string,
  snippet: string,
): Promise<CategorizeResult> {
  const knownCategories = getAllCategories()
    .map(c => `${c.id}: ${c.name}`)
    .join('\n')

  const prompt = `Du bist ein E-Mail-Kategorisierungs-Assistent. Analysiere diese E-Mail und kategorisiere sie.

BEKANNTE KATEGORIEN:
${knownCategories}

E-MAIL:
Von: ${from}
Betreff: ${subject}
Vorschau: ${snippet}

AUFGABE:
1. Bestimme die beste Kategorie aus den bekannten Kategorien.
2. Falls keine passt, erfinde eine neue präzise Kategorie (z.B. "Versicherung", "Behörden", "Lieferung" etc.).
3. Schreibe eine 1-Satz-Zusammenfassung.
4. Bestimme Priorität (high/medium/low).

Antworte NUR mit diesem JSON (kein Markdown):
{
  "categoryId": "id-aus-liste-oder-neue-id",
  "categoryName": "Name der Kategorie",
  "isNew": false,
  "summary": "Kurze Zusammenfassung was diese Mail bedeutet",
  "priority": "medium"
}`

  try {
    const message = await client.messages.create({
      model: 'claude-haiku-5-5',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    })

    const textBlock = message.content.find((b) => b.type === 'text') as { text: string } | undefined
    if (!textBlock) throw new Error('keine Textantwort')
    const text = textBlock.text.trim()
    const parsed = JSON.parse(text) as CategorizeResult

    // Register new category if AI invented one
    if (parsed.isNew && parsed.categoryId && parsed.categoryName) {
      if (!customCategories.has(parsed.categoryId)) {
        const newCat = makeCategory(parsed.categoryName)
        newCat.id = parsed.categoryId
        customCategories.set(parsed.categoryId, newCat)
        parsed.newCategory = newCat
      }
    }

    return parsed
  } catch {
    return {
      categoryId: 'sonstiges',
      categoryName: 'Sonstiges',
      isNew: false,
      summary: 'Konnte nicht automatisch kategorisiert werden.',
      priority: 'low',
    }
  }
}
