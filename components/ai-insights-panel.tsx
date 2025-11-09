"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useSimulationStore } from "@/lib/store"
import { Sparkles, AlertCircle, CheckCircle2, Info, TrendingUp, ChevronDown, ChevronUp } from "lucide-react"

export function AIInsightsPanel() {
  const { aiInsights, isRunning } = useSimulationStore()
  const [insights, setInsights] = useState<Array<{ type: string; message: string; severity: string }>>([])
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    if (!isRunning) return
    
    // Transform store insights into UI format
    setInsights(
      aiInsights.map((message) => ({
        type: message.includes("High risk") ? "warning" : message.includes("Moderate risk") ? "caution" : "info",
        message,
        severity: message.includes("High risk") ? "high" : message.includes("Moderate risk") ? "medium" : "low",
      }))
    )
  }, [aiInsights, isRunning])

  const getIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertCircle className="h-4 w-4" />
      case "success":
        return <CheckCircle2 className="h-4 w-4" />
      case "caution":
        return <TrendingUp className="h-4 w-4" />
      default:
        return <Info className="h-4 w-4" />
    }
  }

  const getColor = (type: string) => {
    switch (type) {
      case "warning":
        return "text-red-500"
      case "success":
        return "text-green-500"
      case "caution":
        return "text-orange-500"
      default:
        return "text-blue-500"
    }
  }

  const getBgColor = (type: string) => {
    switch (type) {
      case "warning":
        return "bg-red-500/10 border-red-500/20"
      case "success":
        return "bg-green-500/10 border-green-500/20"
      case "caution":
        return "bg-orange-500/10 border-orange-500/20"
      default:
        return "bg-blue-500/10 border-blue-500/20"
    }
  }

  return (
    <div className={`border-t border-border bg-card transition-all ${isExpanded ? "h-96" : "h-40"}`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-purple-500" />
          <h3 className="text-sm font-semibold text-foreground">AI-Powered Insights</h3>
          {isRunning && (
            <Badge variant="outline" className="bg-purple-500 text-white border-0 text-xs">
              Active
            </Badge>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)} className="h-7">
          {isExpanded ? (
            <>
              <ChevronDown className="h-4 w-4 mr-1" />
              Collapse
            </>
          ) : (
            <>
              <ChevronUp className="h-4 w-4 mr-1" />
              Expand
            </>
          )}
        </Button>
      </div>

      <div className="overflow-y-auto p-4 h-[calc(100%-3rem)]">
        {!isRunning ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Adjust simulation variables to generate AI insights</p>
            </div>
          </div>
        ) : insights.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Analyzing conditions...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {insights.map((insight, index) => (
              <Card key={index} className={`p-3 ${getBgColor(insight.type)} border`}>
                <div className="flex items-start gap-3">
                  <div className={`${getColor(insight.type)} mt-0.5`}>{getIcon(insight.type)}</div>
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed">{insight.message}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      insight.severity === "high"
                        ? "border-red-500 text-red-500"
                        : insight.severity === "medium"
                          ? "border-orange-500 text-orange-500"
                          : "border-green-500 text-green-500"
                    }`}
                  >
                    {insight.severity}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
