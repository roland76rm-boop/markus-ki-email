'use client'
import { useApp } from '@/components/layout/AppShell'
import { EmailListView } from '@/components/emails/EmailListView'

export function EmailsContent() {
  const { emails, categories, activeCategory, setActiveCategory } = useApp()

  return (
    <EmailListView
      emails={emails}
      categories={categories}
      activeCategory={activeCategory}
      onCategoryChange={setActiveCategory}
    />
  )
}
