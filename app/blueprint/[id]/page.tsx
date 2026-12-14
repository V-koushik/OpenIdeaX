"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, MessageSquare, Users, Loader2, AlertTriangle } from "lucide-react"
import { BlueprintPreview } from "@/components/blueprint-preview"
import { AiPersonasChat } from "@/components/ai-personas-chat"
import { CoCreationRoom } from "@/components/co-creation-room"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function BlueprintPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const blueprintId = params?.id || "bp1"

  const [activeTab, setActiveTab] = useState("overview")
  const [blueprint, setBlueprint] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)

    fetch(`/api/blueprints/${blueprintId}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return
        if (!ok || !data.success || !data.blueprint) {
          throw new Error(data?.error || "Blueprint not found")
        }
        const bp = data.blueprint
        setBlueprint({
          ...bp,
          problemAnalysis: bp.problemAnalysis || bp.problem_analysis || bp.description,
        })
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load blueprint")
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [blueprintId])

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-500 mx-auto mb-3" />
          <p className="text-muted-foreground">Loading blueprint...</p>
        </div>
      </main>
    )
  }

  if (error || !blueprint) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-md">
          <AlertTriangle className="w-10 h-10 text-yellow-500 mx-auto" />
          <h1 className="text-xl font-bold">Blueprint Not Found</h1>
          <p className="text-muted-foreground text-sm">{error || "This blueprint does not exist."}</p>
          <div className="flex gap-3 justify-center">
            <Link href="/registry">
              <Button variant="outline">Browse Registry</Button>
            </Link>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link
            href="/registry"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Registry
          </Link>
          <h1 className="text-xl font-bold truncate max-w-md">{blueprint.title}</h1>
          <Link href="/">
            <Button variant="ghost" size="sm">Home</Button>
          </Link>
        </div>
      </nav>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Blueprint Overview</TabsTrigger>
            <TabsTrigger value="collaborate" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              AI Collaboration
            </TabsTrigger>
            <TabsTrigger value="co-create" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Co-Creation Room
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <BlueprintPreview
              blueprint={blueprint}
              onBack={() => router.push("/registry")}
              onStartCoCreation={() => setActiveTab("co-create")}
            />
          </TabsContent>

          <TabsContent value="collaborate" className="space-y-6">
            <AiPersonasChat blueprint={blueprint} />
          </TabsContent>

          <TabsContent value="co-create" className="space-y-6">
            <CoCreationRoom blueprintId={blueprint.id} blueprintTitle={blueprint.title} />
          </TabsContent>
        </Tabs>
      </section>
    </main>
  )
}
