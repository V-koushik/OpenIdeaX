import fs from 'node:fs'
import path from 'node:path'
import {
  Blueprint,
  User,
  CollaborationRoom,
  Comment,
  VisualPrototype,
  PitchDeck,
  ImpactScore,
  RoomMember
} from './database-schema'

export interface RoomNoteRecord {
  id: string
  blueprint_id: string
  title: string
  content: string
  author: string
  created_at: Date
  updated_at: Date
}

interface PersistedStore {
  blueprints: Blueprint[]
  users: User[]
  rooms: CollaborationRoom[]
  comments: Comment[]
  notes: RoomNoteRecord[]
  visualPrototypes: VisualPrototype[]
  pitchDecks: PitchDeck[]
  impactScores: ImpactScore[]
}

const DATA_DIR = path.join(process.cwd(), '.data')
const DATA_FILE = path.join(DATA_DIR, 'openideax-db.json')

function createSeedBlueprints(): Blueprint[] {
  const now = new Date()
  return [
    {
      id: 'bp1',
      title: 'Climate-Resilient Agriculture Initiative',
      description: 'Develop and distribute drought-resistant crop varieties with IoT soil telemetry for sub-Saharan Africa',
      problem_analysis:
        'Erratic rainfall and rising temperatures reduce smallholder crop yields by up to 35% across semi-arid regions, threatening food security and rural livelihoods.',
      solutions: [
        {
          id: 'sol-bp1-1',
          title: 'Drought-Tolerant Seed & Micro-Irrigation Network',
          description: 'Open-source agronomic guidelines paired with solar-powered drip irrigation and community seed banks.',
          impact: 89,
          timeline: '12-18 months',
          resources: ['Agronomists', 'Seed cooperatives', 'Low-cost moisture sensors'],
          implementation_steps: ['Regional soil & seed trials', 'Cooperative onboarding', 'Sensor & irrigation rollout'],
        },
        {
          id: 'sol-bp1-2',
          title: 'SMS Climate Advisory Co-Pilot',
          description: 'Localized weather alerts and planting schedules delivered via offline-first SMS and voice.',
          impact: 84,
          timeline: '6-9 months',
          resources: ['Meteorological APIs', 'SMS gateway', 'Local extension agents'],
          implementation_steps: ['Integrate weather feeds', 'Translate advisories', 'Pilot with 500 farms'],
        },
      ],
      roadmap: [
        {
          id: 'phase-bp1-1',
          phase: 'Phase 1: Research & Seed Selection',
          description: 'Identify climate-resilient cultivars and partner with regional agricultural institutes.',
          duration: '4 months',
          tasks: 8,
          milestones: ['Partner MOUs signed', 'Baseline yield survey completed'],
          resources_needed: ['Research grant', 'Field agronomists'],
        },
        {
          id: 'phase-bp1-2',
          phase: 'Phase 2: Pilot Deployment',
          description: 'Deploy micro-irrigation kits and SMS advisories across 3 pilot districts.',
          duration: '6 months',
          tasks: 12,
          milestones: ['500 farms equipped', 'First harvest evaluation'],
          resources_needed: ['Hardware kits', 'SMS credits'],
        },
        {
          id: 'phase-bp1-3',
          phase: 'Phase 3: Open Scale-Up',
          description: 'Publish open blueprints and train local cooperatives for self-sustaining expansion.',
          duration: '8 months',
          tasks: 15,
          milestones: ['Open-source playbook released', '5,000+ farms onboarded'],
          resources_needed: ['Training materials', 'Regional NGO partners'],
        },
      ],
      sdg_alignment: [
        { sdg: 'SDG 2: Zero Hunger', alignment_score: 95, description: 'Improves food security and smallholder resilience', indicators: ['Crop yield stability'] },
        { sdg: 'SDG 13: Climate Action', alignment_score: 88, description: 'Builds adaptive capacity to climate shocks', indicators: ['Water efficiency'] },
      ],
      estimated_budget: '$450,000 - $800,000',
      team_composition: ['Lead Agronomist', 'IoT Systems Engineer', 'Community Coordinator', 'Data Scientist'],
      success_metrics: ['30% yield increase in drought years', '40% reduction in irrigation water use', '65% farmer adoption rate'],
      risks: ['Supply chain delays for sensors', 'Low initial trust in automated advisories'],
      created_at: new Date('2025-08-15T10:00:00Z'),
      updated_at: now,
      created_by: 'Global Agriculture Network',
      status: 'published',
      visibility: 'public',
      tags: ['climate', 'agriculture', 'sustainability', 'iot'],
      views: 2341,
      stars: 892,
      forks: 156,
    },
    {
      id: 'bp2',
      title: 'Urban Water Management System',
      description: 'Smart acoustic leak detection and equitable water distribution telemetry for growing cities',
      problem_analysis:
        'Aging municipal pipes lose 25-40% of treated water before reaching households, disproportionately affecting informal settlements.',
      solutions: [
        {
          id: 'sol-bp2-1',
          title: 'Open Acoustic Pipe Monitoring Nodes',
          description: 'Low-cost LoRaWAN acoustic sensors that pinpoint underground leaks in real time.',
          impact: 85,
          timeline: '9-12 months',
          resources: ['LoRaWAN gateways', 'Edge ML firmware', 'Municipal water engineers'],
          implementation_steps: ['Sensor calibration', 'District mesh installation', 'Operator dashboard rollout'],
        },
      ],
      roadmap: [
        {
          id: 'phase-bp2-1',
          phase: 'Phase 1: Sensor Prototyping',
          description: 'Validate acoustic anomaly detection on municipal test loops.',
          duration: '3 months',
          tasks: 6,
          milestones: ['90% leak detection precision'],
          resources_needed: ['Hardware lab', 'Test pipes'],
        },
        {
          id: 'phase-bp2-2',
          phase: 'Phase 2: City District Pilot',
          description: 'Instrument 50km of priority distribution mains.',
          duration: '6 months',
          tasks: 10,
          milestones: ['20% non-revenue water reduction'],
          resources_needed: ['Field technicians', 'Cloud dashboard'],
        },
      ],
      sdg_alignment: [
        { sdg: 'SDG 6: Clean Water and Sanitation', alignment_score: 94, description: 'Reduces potable water loss and improves supply reliability', indicators: ['Non-revenue water %'] },
        { sdg: 'SDG 11: Sustainable Cities and Communities', alignment_score: 85, description: 'Modernizes urban resilience infrastructure', indicators: ['Service uptime'] },
      ],
      estimated_budget: '$300,000 - $600,000',
      team_composition: ['Embedded Engineer', 'Hydrologist', 'Full-Stack Developer', 'Municipal Liaison'],
      success_metrics: ['25% reduction in water leakage', '48-hour faster leak repair dispatch'],
      risks: ['Municipal procurement timelines', 'Sensor battery maintenance'],
      created_at: new Date('2025-08-10T10:00:00Z'),
      updated_at: now,
      created_by: 'Urban Solutions Collective',
      status: 'published',
      visibility: 'public',
      tags: ['water', 'urban', 'technology', 'infrastructure'],
      views: 1876,
      stars: 756,
      forks: 124,
    },
    {
      id: 'bp3',
      title: 'Community Renewable Microgrid Framework',
      description: 'Open-source solar microgrid orchestration and peer-to-peer energy sharing for off-grid towns',
      problem_analysis:
        'Over 600 million people lack reliable electricity, forcing reliance on costly diesel generators that hinder clinics, schools, and local businesses.',
      solutions: [
        {
          id: 'sol-bp3-1',
          title: 'Modular DC Solar Microgrid Controller',
          description: 'Open hardware controller with predictive battery balancing and pay-as-you-go mobile metering.',
          impact: 92,
          timeline: '12 months',
          resources: ['Solar PV arrays', 'LFP battery banks', 'Open inverter firmware'],
          implementation_steps: ['Load profiling', 'Hardware assembly', 'Community operator training'],
        },
      ],
      roadmap: [
        {
          id: 'phase-bp3-1',
          phase: 'Phase 1: Community Co-Design',
          description: 'Assess village energy demand across clinics, cold storage, and households.',
          duration: '2 months',
          tasks: 5,
          milestones: ['Energy demand baseline'],
          resources_needed: ['Energy auditors'],
        },
        {
          id: 'phase-bp3-2',
          phase: 'Phase 2: Microgrid Commissioning',
          description: 'Install 50kW solar + storage microgrid with local cooperative governance.',
          duration: '6 months',
          tasks: 14,
          milestones: ['99% uptime for health clinic'],
          resources_needed: ['Solar equipment', 'Local electricians'],
        },
      ],
      sdg_alignment: [
        { sdg: 'SDG 7: Affordable and Clean Energy', alignment_score: 96, description: 'Delivers clean, affordable community power', indicators: ['kWh clean energy generated'] },
        { sdg: 'SDG 13: Climate Action', alignment_score: 90, description: 'Displaces diesel generation emissions', indicators: ['CO2 tons avoided'] },
      ],
      estimated_budget: '$250,000 - $500,000',
      team_composition: ['Power Systems Engineer', 'Firmware Developer', 'Cooperative Finance Lead'],
      success_metrics: ['50% lower energy cost vs diesel', '99% clinic uptime', '120 tons CO2 avoided/year'],
      risks: ['Battery degradation in high heat', 'Tariff collection governance'],
      created_at: new Date('2025-08-05T10:00:00Z'),
      updated_at: now,
      created_by: 'Clean Energy Alliance',
      status: 'published',
      visibility: 'public',
      tags: ['energy', 'renewable', 'climate', 'community'],
      views: 3102,
      stars: 1243,
      forks: 287,
    },
    {
      id: 'bp4',
      title: 'Offline-First Rural Education Mesh',
      description: 'Solar-powered local content servers and AI-assisted multilingual tutoring for low-connectivity schools',
      problem_analysis:
        'Rural schools frequently lack reliable broadband and localized STEM curricula, widening learning gaps for millions of students.',
      solutions: [
        {
          id: 'sol-bp4-1',
          title: 'Raspberry Pi Classroom Hub & Local AI Tutor',
          description: 'Battery-backed Wi-Fi server hosting open textbooks, interactive labs, and quantized local language models.',
          impact: 81,
          timeline: '6-9 months',
          resources: ['Edge servers', 'Open educational resources', 'Teacher training workshops'],
          implementation_steps: ['Curate OER packs', 'Deploy classroom hubs', 'Measure literacy & numeracy gains'],
        },
      ],
      roadmap: [
        {
          id: 'phase-bp4-1',
          phase: 'Phase 1: Curriculum & Hub Packaging',
          description: 'Package multilingual STEM content and offline quiz engine.',
          duration: '3 months',
          tasks: 7,
          milestones: ['Offline OS image v1.0'],
          resources_needed: ['Curriculum designers', 'Linux engineers'],
        },
      ],
      sdg_alignment: [
        { sdg: 'SDG 4: Quality Education', alignment_score: 93, description: 'Expands equitable access to quality learning materials', indicators: ['Student proficiency gain'] },
        { sdg: 'SDG 10: Reduced Inequalities', alignment_score: 82, description: 'Bridges urban-rural digital education divide', indicators: ['Schools connected'] },
      ],
      estimated_budget: '$120,000 - $250,000',
      team_composition: ['EdTech Architect', 'Curriculum Lead', 'Teacher Trainer'],
      success_metrics: ['25% improvement in STEM test scores', '50 rural schools equipped'],
      risks: ['Device maintenance in remote areas', 'Teacher onboarding time'],
      created_at: new Date('2025-07-28T10:00:00Z'),
      updated_at: now,
      created_by: 'Education for All Foundation',
      status: 'published',
      visibility: 'public',
      tags: ['education', 'digital', 'access', 'offline'],
      views: 1543,
      stars: 634,
      forks: 98,
    },
    {
      id: 'bp5',
      title: 'Rural Telemedicine & Cold-Chain Network',
      description: 'Mobile triage diagnostics and solar vaccine cold-chain telemetry for underserved clinics',
      problem_analysis:
        'Remote clinics struggle with specialist shortages and vaccine spoilage due to unmonitored refrigeration.',
      solutions: [
        {
          id: 'sol-bp5-1',
          title: 'Low-Bandwidth Telemedicine & Cold-Chain Alerting',
          description: 'Store-and-forward clinical triage app paired with cellular temperature loggers.',
          impact: 87,
          timeline: '9 months',
          resources: ['Community health workers', 'Temperature sensors', 'Regional hospital doctors'],
          implementation_steps: ['Deploy cold-chain sensors', 'Train health workers', 'Launch tele-consults'],
        },
      ],
      roadmap: [
        {
          id: 'phase-bp5-1',
          phase: 'Phase 1: Clinical Workflow Design',
          description: 'Co-design triage protocols with rural nurses and physicians.',
          duration: '3 months',
          tasks: 6,
          milestones: ['HIPAA/GDPR-aligned triage spec'],
          resources_needed: ['Medical advisors', 'UX researchers'],
        },
      ],
      sdg_alignment: [
        { sdg: 'SDG 3: Good Health and Well-being', alignment_score: 95, description: 'Reduces preventable morbidity and vaccine loss', indicators: ['Consultation turnaround time'] },
      ],
      estimated_budget: '$200,000 - $400,000',
      team_composition: ['Clinical Lead', 'Mobile Engineer', 'Hardware Specialist'],
      success_metrics: ['<2% vaccine spoilage rate', 'Under 4-hour specialist triage turnaround'],
      risks: ['Patient data privacy compliance', 'Intermittent cellular coverage'],
      created_at: new Date('2025-07-20T10:00:00Z'),
      updated_at: now,
      created_by: 'Global Health Initiative',
      status: 'published',
      visibility: 'public',
      tags: ['healthcare', 'mobile', 'telemedicine', 'iot'],
      views: 2156,
      stars: 891,
      forks: 167,
    },
  ]
}

function createInitialStore(): PersistedStore {
  return {
    blueprints: createSeedBlueprints(),
    users: [],
    rooms: [],
    comments: [
      {
        id: 'cmt-1',
        blueprint_id: 'bp1',
        user_id: 'Sarah Chen',
        content: 'We should prioritize partnering with local seed cooperatives in Phase 1.',
        section: 'roadmap',
        created_at: new Date(Date.now() - 3600000),
        updated_at: new Date(Date.now() - 3600000),
        likes: 3,
        is_resolved: false,
      },
    ],
    notes: [
      {
        id: 'note-1',
        blueprint_id: 'bp1',
        title: 'Key Discussion Points',
        content: '1. Budget allocation\n2. Team structure\n3. Timeline adjustments',
        author: 'System',
        created_at: new Date(Date.now() - 7200000),
        updated_at: new Date(Date.now() - 3600000),
      },
    ],
    visualPrototypes: [],
    pitchDecks: [],
    impactScores: [],
  }
}

export class DatabaseService {
  private static instance: DatabaseService
  private store: PersistedStore

  private constructor() {
    this.store = this.loadStore()
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService()
    }
    return DatabaseService.instance
  }

  private loadStore(): PersistedStore {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8')
        const parsed = JSON.parse(raw) as PersistedStore
        if (parsed && Array.isArray(parsed.blueprints) && parsed.blueprints.length > 0) {
          return {
            blueprints: parsed.blueprints.map((bp) => ({
              ...bp,
              created_at: new Date(bp.created_at),
              updated_at: new Date(bp.updated_at),
            })),
            users: parsed.users || [],
            rooms: parsed.rooms || [],
            comments: (parsed.comments || []).map((c) => ({
              ...c,
              created_at: new Date(c.created_at),
              updated_at: new Date(c.updated_at),
            })),
            notes: (parsed.notes || []).map((n) => ({
              ...n,
              created_at: new Date(n.created_at),
              updated_at: new Date(n.updated_at),
            })),
            visualPrototypes: parsed.visualPrototypes || [],
            pitchDecks: parsed.pitchDecks || [],
            impactScores: parsed.impactScores || [],
          }
        }
      }
    } catch (error) {
      console.error('Failed to load database file, initializing fresh store:', error)
    }

    const seeded = createInitialStore()
    this.persistStore(seeded)
    return seeded
  }

  private persistStore(store: PersistedStore = this.store): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true })
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8')
    } catch (error) {
      // Non-fatal in read-only environments; keeps working in-memory
      console.warn('Could not persist database to disk:', error)
    }
  }

  // Blueprint operations
  async createBlueprint(
    blueprint: Omit<Blueprint, 'id' | 'created_at' | 'updated_at' | 'views' | 'stars' | 'forks'>
  ): Promise<Blueprint> {
    const newBlueprint: Blueprint = {
      ...blueprint,
      id: `bp-${this.generateId()}`,
      created_at: new Date(),
      updated_at: new Date(),
      views: 0,
      stars: 0,
      forks: 0,
    }

    this.store.blueprints.unshift(newBlueprint)
    this.persistStore()
    return newBlueprint
  }

  async getBlueprint(id: string): Promise<Blueprint | null> {
    return this.store.blueprints.find((bp) => bp.id === id) || null
  }

  async updateBlueprint(id: string, updates: Partial<Blueprint>): Promise<Blueprint | null> {
    const idx = this.store.blueprints.findIndex((bp) => bp.id === id)
    if (idx === -1) return null

    const updated: Blueprint = {
      ...this.store.blueprints[idx],
      ...updates,
      id,
      updated_at: new Date(),
    }
    this.store.blueprints[idx] = updated
    this.persistStore()
    return updated
  }

  async deleteBlueprint(id: string): Promise<boolean> {
    const before = this.store.blueprints.length
    this.store.blueprints = this.store.blueprints.filter((bp) => bp.id !== id)
    const deleted = this.store.blueprints.length < before
    if (deleted) this.persistStore()
    return deleted
  }

  async listBlueprints(filters?: {
    status?: string
    visibility?: string
    tags?: string[]
    created_by?: string
    limit?: number
    offset?: number
  }): Promise<Blueprint[]> {
    let items = [...this.store.blueprints]

    if (filters?.status) {
      items = items.filter((bp) => bp.status === filters.status)
    }
    if (filters?.visibility) {
      items = items.filter((bp) => bp.visibility === filters.visibility)
    }
    if (filters?.created_by) {
      items = items.filter((bp) => bp.created_by === filters.created_by)
    }
    if (filters?.tags && filters.tags.length > 0) {
      items = items.filter((bp) => filters.tags!.some((tag) => bp.tags.includes(tag)))
    }

    const offset = filters?.offset ?? 0
    const limit = filters?.limit ?? items.length
    return items.slice(offset, offset + limit)
  }

  async starBlueprint(id: string, delta: 1 | -1 = 1): Promise<Blueprint | null> {
    const bp = await this.getBlueprint(id)
    if (!bp) return null
    return this.updateBlueprint(id, { stars: Math.max(0, bp.stars + delta) })
  }

  async forkBlueprint(id: string, forkedBy: string = 'Community Innovator'): Promise<Blueprint | null> {
    const original = await this.getBlueprint(id)
    if (!original) return null

    await this.updateBlueprint(id, { forks: original.forks + 1 })

    return this.createBlueprint({
      title: `${original.title} (Remix)`,
      description: original.description,
      problem_analysis: original.problem_analysis,
      solutions: original.solutions,
      roadmap: original.roadmap,
      sdg_alignment: original.sdg_alignment,
      estimated_budget: original.estimated_budget,
      team_composition: original.team_composition,
      success_metrics: original.success_metrics,
      risks: original.risks,
      created_by: forkedBy,
      status: 'published',
      visibility: 'public',
      tags: Array.from(new Set([...original.tags, 'remix'])),
    })
  }

  // User operations
  async createUser(user: Omit<User, 'id' | 'created_at' | 'last_active'>): Promise<User> {
    const newUser: User = {
      ...user,
      id: `usr-${this.generateId()}`,
      created_at: new Date(),
      last_active: new Date(),
    }

    this.store.users.push(newUser)
    this.persistStore()
    return newUser
  }

  async getUser(id: string): Promise<User | null> {
    return this.store.users.find((u) => u.id === id) || null
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const idx = this.store.users.findIndex((u) => u.id === id)
    if (idx === -1) return null
    this.store.users[idx] = { ...this.store.users[idx], ...updates, id }
    this.persistStore()
    return this.store.users[idx]
  }

  // Collaboration room operations
  async createCollaborationRoom(room: Omit<CollaborationRoom, 'id' | 'created_at'>): Promise<CollaborationRoom> {
    const newRoom: CollaborationRoom = {
      ...room,
      id: `room-${this.generateId()}`,
      created_at: new Date(),
    }

    this.store.rooms.push(newRoom)
    this.persistStore()
    return newRoom
  }

  async getCollaborationRoom(id: string): Promise<CollaborationRoom | null> {
    return this.store.rooms.find((r) => r.id === id) || null
  }

  async addRoomMember(roomId: string, member: Omit<RoomMember, 'joined_at' | 'last_active'>): Promise<boolean> {
    const room = this.store.rooms.find((r) => r.id === roomId)
    if (!room) return false
    room.members.push({
      ...member,
      joined_at: new Date(),
      last_active: new Date(),
    })
    this.persistStore()
    return true
  }

  // Comment operations
  async createComment(comment: Omit<Comment, 'id' | 'created_at' | 'updated_at' | 'likes'>): Promise<Comment> {
    const newComment: Comment = {
      ...comment,
      id: `cmt-${this.generateId()}`,
      created_at: new Date(),
      updated_at: new Date(),
      likes: 0,
    }

    this.store.comments.push(newComment)
    this.persistStore()
    return newComment
  }

  async getComments(blueprintId: string): Promise<Comment[]> {
    return this.store.comments.filter((c) => c.blueprint_id === blueprintId)
  }

  // Room notes operations
  async createNote(note: Omit<RoomNoteRecord, 'id' | 'created_at' | 'updated_at'>): Promise<RoomNoteRecord> {
    const newNote: RoomNoteRecord = {
      ...note,
      id: `note-${this.generateId()}`,
      created_at: new Date(),
      updated_at: new Date(),
    }
    this.store.notes.push(newNote)
    this.persistStore()
    return newNote
  }

  async getNotes(blueprintId: string): Promise<RoomNoteRecord[]> {
    return this.store.notes.filter((n) => n.blueprint_id === blueprintId)
  }

  async deleteNote(blueprintId: string, noteId: string): Promise<boolean> {
    const before = this.store.notes.length
    this.store.notes = this.store.notes.filter((n) => !(n.blueprint_id === blueprintId && n.id === noteId))
    const deleted = this.store.notes.length < before
    if (deleted) this.persistStore()
    return deleted
  }

  // Visual prototype operations
  async createVisualPrototype(prototype: Omit<VisualPrototype, 'id' | 'created_at'>): Promise<VisualPrototype> {
    const newPrototype: VisualPrototype = {
      ...prototype,
      id: `vis-${this.generateId()}`,
      created_at: new Date(),
    }

    this.store.visualPrototypes.push(newPrototype)
    this.persistStore()
    return newPrototype
  }

  async getVisualPrototypes(blueprintId: string): Promise<VisualPrototype[]> {
    return this.store.visualPrototypes.filter((v) => v.blueprint_id === blueprintId)
  }

  // Pitch deck operations
  async createPitchDeck(pitchDeck: Omit<PitchDeck, 'id' | 'created_at'>): Promise<PitchDeck> {
    const newPitchDeck: PitchDeck = {
      ...pitchDeck,
      id: `deck-${this.generateId()}`,
      created_at: new Date(),
    }

    this.store.pitchDecks.push(newPitchDeck)
    this.persistStore()
    return newPitchDeck
  }

  async getPitchDeck(blueprintId: string): Promise<PitchDeck | null> {
    return this.store.pitchDecks.find((p) => p.blueprint_id === blueprintId) || null
  }

  // Impact score operations
  async createImpactScore(impactScore: Omit<ImpactScore, 'id' | 'calculated_at'>): Promise<ImpactScore> {
    const newImpactScore: ImpactScore = {
      ...impactScore,
      id: `imp-${this.generateId()}`,
      calculated_at: new Date(),
    }

    this.store.impactScores.push(newImpactScore)
    this.persistStore()
    return newImpactScore
  }

  async getImpactScore(blueprintId: string): Promise<ImpactScore | null> {
    return this.store.impactScores.find((i) => i.blueprint_id === blueprintId) || null
  }

  // Utility methods
  private generateId(): string {
    return Math.random().toString(36).substring(2, 11)
  }

  async closeConnection(): Promise<void> {
    this.persistStore()
  }
}

// Export singleton instance
export const db = DatabaseService.getInstance()
