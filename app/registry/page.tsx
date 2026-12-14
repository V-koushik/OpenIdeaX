"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Search, Star, Heart, Share2, GitFork, ArrowLeft, Check, Loader2, ExternalLink } from "lucide-react"

interface RegistryBlueprint {
  id: string
  title: string
  description: string
  author: string
  category: string
  sdgs: string[]
  impactScore: number
  views: number
  remixes: number
  likes: number
  createdAt: string
  tags: string[]
  featured: boolean
}

function inferCategory(tags: string[], sdgs: string[]): string {
  const joined = [...tags, ...sdgs].join(" ").toLowerCase()
  if (joined.includes("agricult") || joined.includes("hunger")) return "Agriculture"
  if (joined.includes("water")) return "Water"
  if (joined.includes("energy") || joined.includes("renewable")) return "Energy"
  if (joined.includes("education")) return "Education"
  if (joined.includes("health")) return "Healthcare"
  return "Innovation"
}

export default function RegistryPage() {
  const router = useRouter()
  const [blueprints, setBlueprints] = useState<RegistryBlueprint[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("trending")
  const [likedBlueprints, setLikedBlueprints] = useState<Set<string>>(new Set())
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [forkingId, setForkingId] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/blueprints")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.blueprints)) {
          const mapped: RegistryBlueprint[] = data.blueprints.map((bp: any, index: number) => {
            const sdgs = (bp.sdg_alignment || []).map((s: any) => s.sdg || String(s))
            const tags = bp.tags || []
            return {
              id: bp.id,
              title: bp.title,
              description: bp.description,
              author: bp.created_by || "OpenIdeaX Community",
              category: inferCategory(tags, sdgs),
              sdgs,
              impactScore: bp.impactScore ?? 85,
              views: bp.views ?? 0,
              remixes: bp.forks ?? 0,
              likes: bp.stars ?? 0,
              createdAt: bp.created_at || new Date().toISOString(),
              tags,
              featured: index < 3,
            }
          })
          setBlueprints(mapped)
        }
      })
      .catch((err) => console.error("Failed to load blueprints:", err))
      .finally(() => setIsLoading(false))
  }, [])

  const categories = ["all", ...Array.from(new Set(blueprints.map((b) => b.category)))]

  const filteredBlueprints = blueprints
    .filter((bp) => selectedCategory === "all" || bp.category === selectedCategory)
    .filter(
      (bp) =>
        bp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bp.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortBy === "trending") return b.views - a.views
      if (sortBy === "recent") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      if (sortBy === "impact") return b.impactScore - a.impactScore
      return b.likes - a.likes
    })

  const toggleLike = async (id: string) => {
    const currentlyLiked = likedBlueprints.has(id)
    const nextLiked = new Set(likedBlueprints)
    if (currentlyLiked) {
      nextLiked.delete(id)
    } else {
      nextLiked.add(id)
    }
    setLikedBlueprints(nextLiked)
    setBlueprints((prev) =>
      prev.map((bp) =>
        bp.id === id ? { ...bp, likes: Math.max(0, bp.likes + (currentlyLiked ? -1 : 1)) } : bp
      )
    )

    try {
      await fetch(`/api/blueprints/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: currentlyLiked ? "unstar" : "star" }),
      })
    } catch {}
  }

  const handleRemix = async (id: string) => {
    setForkingId(id)
    try {
      const res = await fetch(`/api/blueprints/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "fork" }),
      })
      const data = await res.json()
      if (res.ok && data.success && data.blueprint?.id) {
        router.push(`/blueprint/${data.blueprint.id}`)
      }
    } catch (err) {
      console.error("Failed to remix blueprint:", err)
    } finally {
      setForkingId(null)
    }
  }

  const handleShare = async (id: string) => {
    const url = `${window.location.origin}/blueprint/${id}`
    await navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Open Blueprint Registry</h1>
            <p className="text-sm text-muted-foreground">Discover, remix, and share innovation blueprints</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/knowledge-graph">
              <Button variant="ghost" size="sm">Knowledge Graph</Button>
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
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Search and Filters */}
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search blueprints by title, description, or tag..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Category Tabs */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted border border-border"
                    }`}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>

              {/* Sort Options */}
              <div className="flex gap-2">
                <span className="text-sm text-muted-foreground flex items-center">Sort by:</span>
                {["trending", "recent", "impact", "popular"].map((option) => (
                  <button
                    key={option}
                    onClick={() => setSortBy(option)}
                    className={`px-3 py-1 text-sm rounded transition-colors ${
                      sortBy === option
                        ? "bg-cyan-500/20 text-cyan-400"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Featured Blueprints */}
            {filteredBlueprints.filter((bp) => bp.featured).length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Featured Blueprints
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredBlueprints
                    .filter((bp) => bp.featured)
                    .map((bp) => (
                      <BlueprintCard
                        key={bp.id}
                        blueprint={bp}
                        isLiked={likedBlueprints.has(bp.id)}
                        isCopied={copiedId === bp.id}
                        isForking={forkingId === bp.id}
                        onLike={() => toggleLike(bp.id)}
                        onRemix={() => handleRemix(bp.id)}
                        onShare={() => handleShare(bp.id)}
                      />
                    ))}
                </div>
              </div>
            )}

            {/* All Blueprints */}
            <div>
              <h2 className="text-xl font-bold mb-4">All Blueprints ({filteredBlueprints.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBlueprints.map((bp) => (
                  <BlueprintCard
                    key={bp.id}
                    blueprint={bp}
                    isLiked={likedBlueprints.has(bp.id)}
                    isCopied={copiedId === bp.id}
                    isForking={forkingId === bp.id}
                    onLike={() => toggleLike(bp.id)}
                    onRemix={() => handleRemix(bp.id)}
                    onShare={() => handleShare(bp.id)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

function BlueprintCard({
  blueprint,
  isLiked,
  isCopied,
  isForking,
  onLike,
  onRemix,
  onShare,
}: {
  blueprint: RegistryBlueprint
  isLiked: boolean
  isCopied: boolean
  isForking: boolean
  onLike: () => void
  onRemix: () => void
  onShare: () => void
}) {
  return (
    <Card className="p-6 bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <Link href={`/blueprint/${blueprint.id}`} className="hover:text-cyan-400 transition-colors">
            <h3 className="font-semibold text-lg mb-1 line-clamp-2">{blueprint.title}</h3>
          </Link>
          <p className="text-xs text-muted-foreground">{blueprint.author}</p>
        </div>
        <div className="bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded text-xs font-medium whitespace-nowrap ml-2">
          {blueprint.impactScore}% Impact
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">{blueprint.description}</p>

      {/* SDGs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {blueprint.sdgs.map((sdg) => (
          <span key={sdg} className="bg-muted/50 text-muted-foreground text-xs px-2 py-1 rounded">
            {sdg}
          </span>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4 p-3 bg-muted/50 rounded-lg">
        <div className="text-center">
          <div className="text-xs text-muted-foreground mb-1">Views</div>
          <div className="font-semibold text-sm">{blueprint.views}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-muted-foreground mb-1">Remixes</div>
          <div className="font-semibold text-sm">{blueprint.remixes}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-muted-foreground mb-1">Likes</div>
          <div className="font-semibold text-sm">{blueprint.likes}</div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mb-4">
        {blueprint.tags.map((tag) => (
          <span key={tag} className="bg-cyan-500/10 text-cyan-400 text-xs px-2 py-1 rounded-full">
            #{tag}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-border">
        <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={onLike}>
          <Heart className={`w-4 h-4 mr-1 ${isLiked ? "fill-current text-red-500" : ""}`} />
          {isLiked ? "Liked" : "Like"}
        </Button>
        <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={onRemix} disabled={isForking}>
          <GitFork className="w-4 h-4 mr-1" />
          {isForking ? "..." : "Remix"}
        </Button>
        <Button variant="outline" size="sm" className="bg-transparent" onClick={onShare}>
          {isCopied ? <Check className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4" />}
        </Button>
        <Link href={`/blueprint/${blueprint.id}`}>
          <Button variant="outline" size="sm" className="bg-transparent">
            <ExternalLink className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </Card>
  )
}
