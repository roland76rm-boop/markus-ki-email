export interface Email {
  id: string
  threadId: string
  from: string
  fromName: string
  to: string
  subject: string
  snippet: string
  body?: string
  date: string
  isRead: boolean
  isStarred: boolean
  labels: string[]
  category: Category
  aiSummary?: string
  priority: 'high' | 'medium' | 'low'
  attachments: number
}

export interface Category {
  id: string
  name: string
  color: string
  bgColor: string
  textColor: string
  icon: string
  count?: number
  isCustom?: boolean
}

export interface EmailStats {
  total: number
  unread: number
  today: number
  thisWeek: number
  byCategory: Record<string, number>
  byDate: { date: string; count: number }[]
  topSenders: { email: string; name: string; count: number }[]
}

export interface SyncStatus {
  lastSync: string | null
  totalProcessed: number
  isRunning: boolean
}

export interface UserCategories {
  categories: Category[]
  updatedAt: string
}
