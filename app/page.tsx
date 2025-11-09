"use client"

import { WorkspaceHeader } from "@/components/workspace-header"
import { ScenarioPanel } from "@/components/scenario-panel"
import { MapView } from "@/components/map-view"
import { AnalyticsPanel } from "@/components/analytics-panel"
import { AIInsightsPanel } from "@/components/ai-insights-panel"

export default function RiskWorkspace() {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <WorkspaceHeader />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Scenarios */}
        <aside className="border-r bg-muted/30 w-80">
          <ScenarioPanel />
        </aside>

        {/* Center - Map View */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 bg-muted relative">
            <MapView />
          </div>

          {/* Bottom Panel - AI Insights */}
          <AIInsightsPanel />
        </div>

        {/* Right Panel - Analytics */}
        <div className="w-96 border-l border-border bg-card flex flex-col">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">Risk Analytics</h2>
          </div>
          <AnalyticsPanel />
        </div>
      </div>
    </div>
  )
}
