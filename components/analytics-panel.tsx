"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useSimulationStore } from "@/lib/store"
import { BarChart3, TrendingUp, AlertTriangle, DollarSign, Target, Activity } from "lucide-react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export function AnalyticsPanel() {
  const { variables, isRunning, analysisResults } = useSimulationStore()

  // Generate time-series data based on variables
  const timeSeriesData = useMemo(() => {
    const data = []
    const windSpeed = variables.wind_speed || 0
    const humidity = variables.humidity || 50
    const temp = variables.temperature || 70

    for (let i = 0; i < 24; i++) {
      const hour = i
      const riskScore =
        windSpeed * (1 + Math.sin(i / 3) * 0.2) * 0.4 +
        (100 - humidity) * (1 + Math.cos(i / 4) * 0.15) * 0.3 +
        (temp - 40) * (1 + Math.sin(i / 5) * 0.1) * 0.3

      data.push({
        hour: `${hour}:00`,
        risk: Math.max(0, Math.min(100, riskScore)),
        spread: Math.max(0, Math.min(100, riskScore * 1.2)),
      })
    }
    return data
  }, [variables])

  // Variable impact data
  const variableImpact = useMemo(() => {
    return [
      {
        name: "Wind",
        value: variables.wind_speed || 0,
        max: 60,
        impact: ((variables.wind_speed || 0) / 60) * 100,
      },
      {
        name: "Temp",
        value: variables.temperature || 70,
        max: 120,
        impact: ((variables.temperature - 40) / 80) * 100,
      },
      {
        name: "Dry",
        value: 100 - (variables.humidity || 50),
        max: 100,
        impact: 100 - (variables.humidity || 50),
      },
      {
        name: "Vegetation",
        value: variables.vegetation_density || 60,
        max: 100,
        impact: variables.vegetation_density || 60,
      },
    ]
  }, [variables])

  // Calculate overall risk score
  const overallRisk = useMemo(() => {
    const windFactor = (variables.wind_speed || 0) / 60
    const humidityFactor = (100 - (variables.humidity || 50)) / 100
    const tempFactor = ((variables.temperature || 70) - 40) / 80
    const vegFactor = (variables.vegetation_density || 60) / 100

    return Math.round((windFactor * 0.35 + humidityFactor * 0.25 + tempFactor * 0.25 + vegFactor * 0.15) * 100)
  }, [variables])

  const getRiskLevel = (score: number) => {
    if (score >= 70) return { label: "Critical", color: "text-red-500", bgColor: "bg-red-500" }
    if (score >= 50) return { label: "High", color: "text-orange-500", bgColor: "bg-orange-500" }
    if (score >= 30) return { label: "Moderate", color: "text-yellow-500", bgColor: "bg-yellow-500" }
    return { label: "Low", color: "text-green-500", bgColor: "bg-green-500" }
  }

  const riskLevel = getRiskLevel(overallRisk)

  return (
    <div className="flex-1 overflow-y-auto space-y-4 p-4">
      {/* Risk Score Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Overall Risk Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold mb-2">{overallRisk}</div>
          <Progress value={overallRisk} className="h-2 mb-2" />
          <Badge variant="outline" className={`${riskLevel.bgColor} text-white border-0`}>
            {riskLevel.label} Risk
          </Badge>
        </CardContent>
      </Card>

      {/* Risk Over Time Chart */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium">Risk Forecast (24h)</CardTitle>
              <CardDescription className="text-xs">Projected risk levels</CardDescription>
            </div>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              risk: {
                label: "Risk Level",
                color: "hsl(var(--chart-1))",
              },
              spread: {
                label: "Fire Spread",
                color: "hsl(var(--chart-2))",
              },
            }}
            className="h-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="colorSpread" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={3} />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="spread"
                  stroke="hsl(var(--chart-2))"
                  fillOpacity={1}
                  fill="url(#colorSpread)"
                />
                <Area
                  type="monotone"
                  dataKey="risk"
                  stroke="hsl(var(--chart-1))"
                  fillOpacity={1}
                  fill="url(#colorRisk)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Variable Impact Chart */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium">Risk Factors</CardTitle>
              <CardDescription className="text-xs">Contributing variables</CardDescription>
            </div>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              impact: {
                label: "Impact",
                color: "hsl(var(--chart-3))",
              },
            }}
            className="h-[180px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={variableImpact} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="impact" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Key Metrics</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <span className="text-sm">Fire Probability</span>
            </div>
            <span className="text-sm font-semibold">{Math.min(95, overallRisk + 5)}%</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-500" />
              <span className="text-sm">Est. Loss</span>
            </div>
            <span className="text-sm font-semibold">${((overallRisk / 100) * 25 * 0.3).toFixed(1)}M</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              <span className="text-sm">Spread Rate</span>
            </div>
            <span className="text-sm font-semibold">
              {((variables.wind_speed || 0) * 0.5 + overallRisk * 0.05).toFixed(1)} mph
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Status Indicator */}
      {isRunning && (
        <Card className="border-orange-500 bg-orange-500/10">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-sm font-medium">Analysis in progress...</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
