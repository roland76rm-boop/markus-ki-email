'use client'
import { useApp } from '@/components/layout/AppShell'
import { StatsGrid } from '@/components/dashboard/StatsGrid'
import { CategoryChart } from '@/components/dashboard/CategoryChart'
import { TimelineChart } from '@/components/dashboard/TimelineChart'
import { TopSenders } from '@/components/dashboard/TopSenders'
import { RecentEmails } from '@/components/dashboard/RecentEmails'

export function DashboardContent() {
  const { emails } = useApp()

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <StatsGrid emails={emails} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart emails={emails} />
        <TopSenders emails={emails} />
      </div>

      <TimelineChart emails={emails} />

      <RecentEmails emails={emails} />
    </div>
  )
}
