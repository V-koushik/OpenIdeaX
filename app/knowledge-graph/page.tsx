"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { KnowledgeGraphViewer } from "@/components/knowledge-graph-viewer"
import { Network, LinkIcon, ArrowLeft } from "lucide-react"

export default function KnowledgeGraphPage() {
  const [relatedBlueprints, setRelatedBlueprints] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/blueprints")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.blueprints)) {
          setRelatedBlueprints(
            data.blueprints.slice(0, 3).map((bp: any) => ({
              id: bp.id,
              title: bp.title,
              similarity: (bp.impactScore ?? 85) / 100,
              reason: bp.description,
            }))
          )
        }
      })
      .catch(() => {})
  }, [])

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Network className="w-6 h-6 text-cyan-500" />
            <h1 className="text-2xl font-bold">Knowledge Graph</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/registry">
              <Button variant="ghost" size="sm">Registry</Button>
            </Link>
            <Link href="/impact">
              <Button variant="ghost" size="sm">Impact</Button>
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
        <div className="space-y-8">
          <KnowledgeGraphViewer />

          {/* Related Blueprints */}
          {relatedBlueprints.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Community Blueprints</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedBlueprints.map((bp) => (
                  <Card
                    key={bp.id}
                    className="p-6 bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors flex flex-col"
                  >
                    <div className="flex items-start justify-between mb-3 gap-2">
                      <h3 className="font-semibold">{bp.title}</h3>
                      <div className="bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded text-xs font-medium whitespace-nowrap">
                        {Math.round(bp.similarity * 100)}%
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-2">{bp.reason}</p>
                    <Link href={`/blueprint/${bp.id}`}>
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        <LinkIcon className="w-4 h-4 mr-2" />
                        View Blueprint
                      </Button>
                    </Link>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
