"use client"

import { useEffect, useRef, useState } from "react"
import { useSimulationStore } from "@/lib/store"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ZoomIn, ZoomOut, Locate, Layers, MapPin } from "lucide-react"

export function MapView() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { asset, variables, isRunning, mapZoom, setMapZoom } = useSimulationStore()
  const [showHeatmap, setShowHeatmap] = useState(true)
  const [animationFrame, setAnimationFrame] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Draw map background
    ctx.fillStyle = "#1a1f2e"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = "#2a3f5f"
    ctx.lineWidth = 1
    const gridSize = 40
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
      ctx.stroke()
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
      ctx.stroke()
    }

    // Draw risk heatmap
    if (showHeatmap) {
      const windSpeed = variables.wind_speed || 0
      const humidity = variables.humidity || 50
      const temp = variables.temperature || 70
      const vegetation = variables.vegetation_density || 60

      // Calculate risk intensity
      const riskIntensity = (windSpeed / 60 + (100 - humidity) / 100 + (temp - 40) / 80 + vegetation / 100) / 4

      // Draw multiple risk zones
      const zones = [
        { x: canvas.width * 0.3, y: canvas.height * 0.4, intensity: riskIntensity * 1.2 },
        { x: canvas.width * 0.6, y: canvas.height * 0.3, intensity: riskIntensity * 0.9 },
        { x: canvas.width * 0.5, y: canvas.height * 0.6, intensity: riskIntensity * 1.1 },
        { x: canvas.width * 0.7, y: canvas.height * 0.7, intensity: riskIntensity * 0.8 },
      ]

      zones.forEach((zone, index) => {
        const gradient = ctx.createRadialGradient(zone.x, zone.y, 0, zone.x, zone.y, (150 * mapZoom) / 13)

        const alpha = Math.min(zone.intensity * 0.6, 0.6)
        const pulseEffect = isRunning ? Math.sin((animationFrame + index * 30) * 0.05) * 0.1 + 1 : 1

        if (zone.intensity > 0.7) {
          gradient.addColorStop(0, `rgba(239, 68, 68, ${alpha * pulseEffect})`)
          gradient.addColorStop(0.5, `rgba(251, 146, 60, ${alpha * 0.5 * pulseEffect})`)
          gradient.addColorStop(1, `rgba(251, 146, 60, 0)`)
        } else if (zone.intensity > 0.4) {
          gradient.addColorStop(0, `rgba(251, 146, 60, ${alpha * pulseEffect})`)
          gradient.addColorStop(0.5, `rgba(252, 211, 77, ${alpha * 0.5 * pulseEffect})`)
          gradient.addColorStop(1, `rgba(252, 211, 77, 0)`)
        } else {
          gradient.addColorStop(0, `rgba(74, 222, 128, ${alpha * pulseEffect})`)
          gradient.addColorStop(0.5, `rgba(134, 239, 172, ${alpha * 0.5 * pulseEffect})`)
          gradient.addColorStop(1, `rgba(134, 239, 172, 0)`)
        }

        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      })
    }

    // Draw asset location
    const assetX = canvas.width / 2
    const assetY = canvas.height / 2

    // Asset marker shadow
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)"
    ctx.shadowBlur = 10
    ctx.shadowOffsetX = 2
    ctx.shadowOffsetY = 2

    // Asset marker
    ctx.fillStyle = "#3b82f6"
    ctx.beginPath()
    ctx.arc(assetX, assetY, 8, 0, Math.PI * 2)
    ctx.fill()

    // Reset shadow
    ctx.shadowColor = "transparent"
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0

    // Asset marker border
    ctx.strokeStyle = "#ffffff"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(assetX, assetY, 8, 0, Math.PI * 2)
    ctx.stroke()

    // Asset pulse effect
    if (isRunning) {
      const pulseRadius = 8 + Math.sin(animationFrame * 0.1) * 5
      ctx.strokeStyle = `rgba(59, 130, 246, ${0.5 - (pulseRadius - 8) / 20})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(assetX, assetY, pulseRadius, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Draw wind direction arrows if wind speed is significant
    if (variables.wind_speed && variables.wind_speed > 10) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)"
      ctx.lineWidth = 2
      const arrowSpacing = 60
      const windAngle = (animationFrame * 0.02) % (Math.PI * 2)

      for (let x = arrowSpacing; x < canvas.width; x += arrowSpacing) {
        for (let y = arrowSpacing; y < canvas.height; y += arrowSpacing) {
          const arrowLength = 15 + (variables.wind_speed / 60) * 10
          const endX = x + Math.cos(windAngle) * arrowLength
          const endY = y + Math.sin(windAngle) * arrowLength

          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(endX, endY)
          ctx.stroke()

          // Arrow head
          const headLength = 5
          const headAngle = Math.PI / 6
          ctx.beginPath()
          ctx.moveTo(endX, endY)
          ctx.lineTo(
            endX - headLength * Math.cos(windAngle - headAngle),
            endY - headLength * Math.sin(windAngle - headAngle),
          )
          ctx.moveTo(endX, endY)
          ctx.lineTo(
            endX - headLength * Math.cos(windAngle + headAngle),
            endY - headLength * Math.sin(windAngle + headAngle),
          )
          ctx.stroke()
        }
      }
    }
  }, [variables, showHeatmap, isRunning, mapZoom, animationFrame])

  // Animation loop
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setAnimationFrame((prev) => prev + 1)
    }, 50)

    return () => clearInterval(interval)
  }, [isRunning])

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="w-full h-full" />

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <Card className="p-2">
          <Button variant="ghost" size="icon" onClick={() => setMapZoom(Math.min(mapZoom + 1, 18))}>
            <ZoomIn className="h-4 w-4" />
          </Button>
        </Card>
        <Card className="p-2">
          <Button variant="ghost" size="icon" onClick={() => setMapZoom(Math.max(mapZoom - 1, 8))}>
            <ZoomOut className="h-4 w-4" />
          </Button>
        </Card>
        <Card className="p-2">
          <Button variant="ghost" size="icon">
            <Locate className="h-4 w-4" />
          </Button>
        </Card>
        <Card className="p-2">
          <Button variant={showHeatmap ? "default" : "ghost"} size="icon" onClick={() => setShowHeatmap(!showHeatmap)}>
            <Layers className="h-4 w-4" />
          </Button>
        </Card>
      </div>

      {/* Asset Info Card */}
      <Card className="absolute bottom-4 left-4 p-4 min-w-64">
        <div className="flex items-start gap-3">
          <div className="bg-blue-500 p-2 rounded-lg">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-sm">{asset.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">{asset.type}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="text-xs">
                Value: ${(asset.value / 1000000).toFixed(1)}M
              </Badge>
              {isRunning && <Badge className="bg-orange-500 text-white text-xs">Analyzing</Badge>}
            </div>
          </div>
        </div>
      </Card>

      {/* Legend */}
      {showHeatmap && (
        <Card className="absolute top-4 left-4 p-3">
          <h4 className="text-xs font-semibold mb-2">Risk Level</h4>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-500" />
              <span className="text-xs">High</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-500" />
              <span className="text-xs">Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-500" />
              <span className="text-xs">Low</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
