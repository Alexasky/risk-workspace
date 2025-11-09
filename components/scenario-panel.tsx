"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useSimulationStore } from "@/lib/store"
import { Wind, Droplets, Flame, Trees, Users, Building2, Activity, RotateCcw, Play, Square } from "lucide-react"

const VARIABLES = [
  {
    id: "wind_speed",
    name: "Wind Speed",
    icon: Wind,
    unit: "mph",
    min: 0,
    max: 60,
    step: 1,
    color: "text-cyan-500",
  },
  {
    id: "humidity",
    name: "Humidity",
    icon: Droplets,
    unit: "%",
    min: 0,
    max: 100,
    step: 1,
    color: "text-blue-500",
  },
  {
    id: "temperature",
    name: "Temperature",
    icon: Flame,
    unit: "°F",
    min: 40,
    max: 120,
    step: 1,
    color: "text-orange-500",
  },
  {
    id: "vegetation_density",
    name: "Vegetation Density",
    icon: Trees,
    unit: "%",
    min: 0,
    max: 100,
    step: 1,
    color: "text-green-600",
  },
  {
    id: "population_density",
    name: "Population Density",
    icon: Users,
    unit: "per km²",
    min: 0,
    max: 10000,
    step: 100,
    color: "text-purple-500",
  },
  {
    id: "infrastructure_density",
    name: "Infrastructure",
    icon: Building2,
    unit: "%",
    min: 0,
    max: 100,
    step: 1,
    color: "text-slate-600",
  },
]

export function ScenarioPanel() {
  const { variables, updateVariable, isRunning, resetScenario, runAnalysis, scenarios, toggleScenario, stopAnalysis } = useSimulationStore()
  const [draggedVariable, setDraggedVariable] = useState<string | null>(null)

  const handleDragStart = (e: React.DragEvent, variableId: string) => {
    setDraggedVariable(variableId)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    if (!draggedVariable || draggedVariable === targetId) return

    // Get current values
    const draggedValue = (variables as any)[draggedVariable]
    const targetValue = (variables as any)[targetId]

    // Swap the values
    updateVariable(draggedVariable, targetValue)
    updateVariable(targetId, draggedValue)

    setDraggedVariable(null)
  }

  const getRiskLevel = () => {
    const windSpeed = variables.wind_speed || 0
    const humidity = variables.humidity || 50
    const temp = variables.temperature || 70

    const riskScore = windSpeed * 0.4 + (100 - humidity) * 0.3 + (temp - 70) * 0.3

    if (riskScore > 30) return { level: "High", color: "bg-red-500" }
    if (riskScore > 15) return { level: "Medium", color: "bg-orange-500" }
    return { level: "Low", color: "bg-green-500" }
  }

  const risk = getRiskLevel()

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Scenario Variables
            </CardTitle>
            <CardDescription>Adjust parameters and drag to compare values</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={`${risk.color} text-white border-0`}>
              Risk: {risk.level}
            </Badge>
            <Button variant="outline" size="icon" onClick={resetScenario} disabled={isRunning}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto space-y-4">
        {!isRunning ? (
          <Button onClick={runAnalysis} className="w-full cursor-pointer" size="lg">
            <Play className="h-4 w-4 mr-2" />
            Run Analysis
          </Button>
        ) : (
          <Button onClick={stopAnalysis} className="w-full bg-red-600 hover:bg-red-700 cursor-pointer" size="lg">
            <Square className="h-4 w-4 mr-2" />
            Stop Analysis
          </Button>
        )}

        {/* Scenarios list: toggle to activate/deactivate scenarios for analysis */}
        <div className="mt-4">
          <h3 className="text-sm font-medium mb-2">Scenarios</h3>
          <div className="space-y-2">
            {scenarios.map((s) => (
              <label
                key={s.id}
                className="flex items-center justify-between p-2 rounded-md bg-muted/50"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={s.active}
                    onChange={() => toggleScenario(s.id)}
                    disabled={isRunning}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">{s.name}</span>
                </div>
                <span className="text-xs text-muted-foreground">Severity {s.severity}</span>
              </label>
            ))}
          </div>
        </div>

        {VARIABLES.map((variable) => {
          const Icon = variable.icon
          const value = (variables as any)[variable.id] ?? (variable.min + variable.max) / 2

          return (
            <div
              key={variable.id}
              draggable={!isRunning}
              onDragStart={(e) => handleDragStart(e, variable.id)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, variable.id)}
              className={`p-4 rounded-lg border bg-card transition-all cursor-move hover:shadow-md ${
                draggedVariable === variable.id ? "opacity-50 scale-95" : ""
              } ${isRunning ? "cursor-not-allowed opacity-60" : ""}`}
            >
              <div className="flex items-center justify-between mb-3">
                <Label htmlFor={variable.id} className="flex items-center gap-2 text-sm font-medium">
                  <Icon className={`h-4 w-4 ${variable.color}`} />
                  {variable.name}
                </Label>
                <span className="text-sm font-semibold tabular-nums">
                  {value}
                  <span className="text-muted-foreground ml-1">{variable.unit}</span>
                </span>
              </div>
              <Slider
                id={variable.id}
                min={variable.min}
                max={variable.max}
                step={variable.step}
                value={[value]}
                onValueChange={([newValue]) => updateVariable(variable.id, newValue)}
                disabled={isRunning}
                className="cursor-pointer"
              />
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>
                  {variable.min}
                  {variable.unit}
                </span>
                <span>
                  {variable.max}
                  {variable.unit}
                </span>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
