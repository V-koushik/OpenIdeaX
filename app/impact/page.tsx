"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ImpactScorecard } from "@/components/impact-scorecard"
import { Button } from "@/components/ui/button"
import { Users, Globe, TrendingUp, Zap, ArrowLeft, Loader2 } from "lucide-react"

export default function ImpactPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [blueprints, setBlueprints] = useState<any[]>([])
  const [selectedId, setSelectedId] = useState<string>("")

  useEffect(() => {
    fetch("/api/blueprints")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.blueprints) && data.blueprints.length > 0) {
          setBlueprints(data.blueprints)
          setSelectedId(data.blueprints[0].id)
        }
      })
      .catch((err) => console.error("Failed to fetch blueprints for impact page:", err))
      .finally(() => setIsLoading(false))
  }, [])

  const activeBlueprint = blueprints.find((b) => b.id === selectedId) || blueprints[0]
  const overallScore = activeBlueprint?.impactScore ?? 88

  const metrics = [
    {
      name: "Social Impact",
      value: Math.min(100, overallScore + 4),
      target: 100,
      unit: "%",
      icon: <Users className="w-5 h-5 text-blue-400" />,
      color: "bg-blue-500/20",
    },
    {
      name: "Environmental Impact",
      value: Math.max(50, overallScore - 3),
      target: 100,
      unit: "%",
      icon: <Globe className="w-5 h-5 text-green-400" />,
      color: "bg-green-500/20",
    },
    {
      name: "Economic Viability",
      value: Math.min(100, overallScore + 2),
      target: 100,
      unit: "%",
      icon: <TrendingUp className="w-5 h-5 text-yellow-400" />,
      color: "bg-yellow-500/20",
    },
    {
      name: "Innovation Score",
      value: Math.min(100, 65 + (activeBlueprint?.solutions?.length || 1) * 10),
      target: 100,
      unit: "%",
      icon: <Zap className="w-5 h-5 text-purple-400" />,
      color: "bg-purple-500/20",
    },
  ]

  const sdgAlignment =
    activeBlueprint?.sdg_alignment?.length > 0
      ? activeBlueprint.sdg_alignment.map((sdg: any) => ({
          sdg: sdg.sdg.split(":")[0],
          score: sdg.alignment_score,
        }))
      : [
          { sdg: "SDG 2", score: 92 },
          { sdg: "SDG 13", score: 88 },
        ]

  const timelineData = [
    { month: "Month 1", impact: 15 },
    { month: "Month 3", impact: 35 },
    { month: "Month 6", impact: 58 },
    { month: "Month 9", impact: 75 },
    { month: "Month 12", impact: overallScore },
    { month: "Month 18", impact: Math.min(100, overallScore + 6) },
  ]

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mx-auto mb-4" />
          <p className="text-muted-foreground">Loading impact analysis...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Impact Measurement Dashboard</h1>
          <div className="flex items-center gap-3">
            {blueprints.length > 0 && (
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="p-2 bg-muted/50 border border-border rounded-lg text-sm max-w-xs"
              >
                {blueprints.map((bp) => (
                  <option key={bp.id} value={bp.id}>
                    {bp.title}
                  </option>
                ))}
              </select>
            )}
            <Link href="/registry">
              <Button variant="ghost" size="sm">Registry</Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ImpactScorecard
          blueprintTitle={activeBlueprint?.title || "Climate-Resilient Agriculture Initiative"}
          overallScore={overallScore}
          metrics={metrics}
          sdgAlignment={sdgAlignment}
          timelineData={timelineData}
        />
      </section>
    </main>
  )
}
