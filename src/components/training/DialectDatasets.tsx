import { useState, useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from 'sonner'
import { 
  Database,
  Upload,
  Play,
  Pause,
  Download,
  CheckCircle,
  XCircle,
  Target,
  ChartBar,
  MagnifyingGlass,
  Plus,
  Trash,
  CloudArrowUp,
  Waveform,
  Info,
  Star
} from '@phosphor-icons/react'
import { useKV } from '@github/spark/hooks'
import { ACCENT_PROFILES } from '@/components/voice/LanguageAccentSelector'

interface TrainingDataset {
  id: string
  accentId: string
  accentName: string
  region: string
  phraseology: string
  audioUrl?: string
  transcription: string
  commandType: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  uploadDate: number
  uploadedBy?: string
  duration?: number
  quality: number
  verified: boolean
}

interface DialectPerformanceMetrics {
  accentId: string
  totalSamples: number
  correctRecognitions: number
  averageConfidence: number
  commonErrors: string[]
  lastTested: number
}

const PRESET_TRAINING_DATA: TrainingDataset[] = [
  {
    id: 'preset-1',
    accentId: 'british',
    accentName: 'British English (RP)',
    region: 'United Kingdom',
    phraseology: 'Speedbird 52, descend flight level two-four-zero',
    transcription: 'Speedbird 52, descend flight level two-four-zero',
    commandType: 'ALTITUDE_CLEARANCE',
    difficulty: 'Beginner',
    uploadDate: Date.now() - 86400000 * 30,
    duration: 4.2,
    quality: 0.95,
    verified: true
  },
  {
    id: 'preset-2',
    accentId: 'american',
    accentName: 'American English (General American)',
    region: 'United States',
    phraseology: 'United 215, turn left heading zero-nine-zero',
    transcription: 'United 215, turn left heading zero-nine-zero',
    commandType: 'HEADING_INSTRUCTION',
    difficulty: 'Beginner',
    uploadDate: Date.now() - 86400000 * 25,
    duration: 3.8,
    quality: 0.93,
    verified: true
  },
  {
    id: 'preset-3',
    accentId: 'indian',
    accentName: 'Indian English',
    region: 'South Asia',
    phraseology: 'Air India 412, contact Singapore Approach on one-two-four decimal three',
    transcription: 'Air India 412, contact Singapore Approach on one-two-four decimal three',
    commandType: 'FREQUENCY_CHANGE',
    difficulty: 'Intermediate',
    uploadDate: Date.now() - 86400000 * 20,
    duration: 5.1,
    quality: 0.89,
    verified: true
  },
  {
    id: 'preset-4',
    accentId: 'singaporean',
    accentName: 'Singaporean English',
    region: 'Southeast Asia',
    phraseology: 'Singapore 117, radar contact, climb and maintain flight level three-five-zero',
    transcription: 'Singapore 117, radar contact, climb and maintain flight level three-five-zero',
    commandType: 'RADAR_CONTACT',
    difficulty: 'Intermediate',
    uploadDate: Date.now() - 86400000 * 18,
    duration: 4.9,
    quality: 0.91,
    verified: true
  },
  {
    id: 'preset-5',
    accentId: 'australian',
    accentName: 'Australian English',
    region: 'Australia',
    phraseology: 'Qantas 12, position POLIN, time 0845, flight level three-five-zero, estimating SAMKO at 0912',
    transcription: 'Qantas 12, position POLIN, time 0845, flight level three-five-zero, estimating SAMKO at 0912',
    commandType: 'POSITION_REPORT',
    difficulty: 'Advanced',
    uploadDate: Date.now() - 86400000 * 15,
    duration: 6.3,
    quality: 0.88,
    verified: true
  },
  {
    id: 'preset-6',
    accentId: 'cantonese',
    accentName: 'Cantonese-accented English',
    region: 'Hong Kong',
    phraseology: 'Cathay 780, turn right heading two-seven-zero, descend flight level two-five-zero',
    transcription: 'Cathay 780, turn right heading two-seven-zero, descend flight level two-five-zero',
    commandType: 'HEADING_INSTRUCTION',
    difficulty: 'Intermediate',
    uploadDate: Date.now() - 86400000 * 12,
    duration: 5.5,
    quality: 0.86,
    verified: true
  },
  {
    id: 'preset-7',
    accentId: 'japanese',
    accentName: 'Japanese-accented English',
    region: 'Japan',
    phraseology: 'All Nippon 802, cleared for takeoff runway two-zero left, wind two-three-zero at one-five',
    transcription: 'All Nippon 802, cleared for takeoff runway two-zero left, wind two-three-zero at one-five',
    commandType: 'TAKEOFF_CLEARANCE',
    difficulty: 'Advanced',
    uploadDate: Date.now() - 86400000 * 10,
    duration: 5.8,
    quality: 0.84,
    verified: true
  },
  {
    id: 'preset-8',
    accentId: 'french',
    accentName: 'French (France)',
    region: 'France',
    phraseology: 'Air France 447, descend to flight level one-zero-zero, reduce speed to two-five-zero knots',
    transcription: 'Air France 447, descend to flight level one-zero-zero, reduce speed to two-five-zero knots',
    commandType: 'ALTITUDE_CLEARANCE',
    difficulty: 'Advanced',
    uploadDate: Date.now() - 86400000 * 8,
    duration: 6.1,
    quality: 0.82,
    verified: true
  },
  {
    id: 'preset-9',
    accentId: 'arabic-gulf',
    accentName: 'Gulf Arabic English',
    region: 'Gulf States',
    phraseology: 'Emirates 345, climb flight level three-nine-zero, maintain present heading',
    transcription: 'Emirates 345, climb flight level three-nine-zero, maintain present heading',
    commandType: 'ALTITUDE_CLEARANCE',
    difficulty: 'Intermediate',
    uploadDate: Date.now() - 86400000 * 6,
    duration: 4.7,
    quality: 0.87,
    verified: true
  },
  {
    id: 'preset-10',
    accentId: 'german',
    accentName: 'German (Standard)',
    region: 'Germany',
    phraseology: 'Lufthansa 456, hold position, traffic on final approach',
    transcription: 'Lufthansa 456, hold position, traffic on final approach',
    commandType: 'HOLD_INSTRUCTION',
    difficulty: 'Beginner',
    uploadDate: Date.now() - 86400000 * 5,
    duration: 3.9,
    quality: 0.90,
    verified: true
  },
  {
    id: 'preset-11',
    accentId: 'mandarin',
    accentName: 'Mandarin-accented English',
    region: 'China',
    phraseology: 'Air China 981, reduce speed to minimum clean, extend downwind',
    transcription: 'Air China 981, reduce speed to minimum clean, extend downwind',
    commandType: 'SPEED_INSTRUCTION',
    difficulty: 'Advanced',
    uploadDate: Date.now() - 86400000 * 4,
    duration: 5.2,
    quality: 0.85,
    verified: true
  },
  {
    id: 'preset-12',
    accentId: 'korean',
    accentName: 'Korean-accented English',
    region: 'South Korea',
    phraseology: 'Korean Air 123, expedite climb to flight level three-three-zero',
    transcription: 'Korean Air 123, expedite climb to flight level three-three-zero',
    commandType: 'ALTITUDE_CLEARANCE',
    difficulty: 'Intermediate',
    uploadDate: Date.now() - 86400000 * 3,
    duration: 4.4,
    quality: 0.88,
    verified: true
  }
]

export default function DialectDatasets() {
  const [customDatasets = [], setCustomDatasets] = useKV<TrainingDataset[]>('dialect-training-datasets', [])
  const [performanceMetrics = {}, setPerformanceMetrics] = useKV<Record<string, DialectPerformanceMetrics>>('dialect-performance-metrics', {})
  
  const [selectedAccent, setSelectedAccent] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [playingId, setPlayingId] = useState<string | null>(null)
  
  const [newDataset, setNewDataset] = useState({
    accentId: '',
    phraseology: '',
    transcription: '',
    commandType: '',
    difficulty: 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced'
  })

  const allDatasets = useMemo(() => {
    return [...PRESET_TRAINING_DATA, ...customDatasets]
  }, [customDatasets])

  const filteredDatasets = useMemo(() => {
    return allDatasets.filter(dataset => {
      if (selectedAccent !== 'all' && dataset.accentId !== selectedAccent) return false
      if (selectedDifficulty !== 'all' && dataset.difficulty !== selectedDifficulty) return false
      if (searchQuery && !dataset.phraseology.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !dataset.transcription.toLowerCase().includes(searchQuery.toLowerCase())) return false
      return true
    })
  }, [allDatasets, selectedAccent, selectedDifficulty, searchQuery])

  const accentCoverage = useMemo(() => {
    const covered = new Set(allDatasets.map(d => d.accentId))
    return {
      total: ACCENT_PROFILES.length,
      covered: covered.size,
      percentage: Math.round((covered.size / ACCENT_PROFILES.length) * 100)
    }
  }, [allDatasets])

  const datasetStats = useMemo(() => {
    const stats: Record<string, { count: number; avgQuality: number; verified: number }> = {}
    
    allDatasets.forEach(dataset => {
      if (!stats[dataset.accentId]) {
        stats[dataset.accentId] = { count: 0, avgQuality: 0, verified: 0 }
      }
      stats[dataset.accentId].count++
      stats[dataset.accentId].avgQuality += dataset.quality
      if (dataset.verified) stats[dataset.accentId].verified++
    })

    Object.keys(stats).forEach(accentId => {
      stats[accentId].avgQuality = stats[accentId].avgQuality / stats[accentId].count
    })

    return stats
  }, [allDatasets])

  const handleAddDataset = () => {
    if (!newDataset.accentId || !newDataset.phraseology || !newDataset.transcription || !newDataset.commandType) {
      toast.error('Please fill in all required fields')
      return
    }

    const accent = ACCENT_PROFILES.find(a => a.id === newDataset.accentId)
    if (!accent) return

    const dataset: TrainingDataset = {
      id: `custom-${Date.now()}`,
      accentId: newDataset.accentId,
      accentName: accent.name,
      region: accent.region,
      phraseology: newDataset.phraseology,
      transcription: newDataset.transcription,
      commandType: newDataset.commandType,
      difficulty: newDataset.difficulty,
      uploadDate: Date.now(),
      quality: 0.75,
      verified: false
    }

    setCustomDatasets((current = []) => [dataset, ...current])
    
    setNewDataset({
      accentId: '',
      phraseology: '',
      transcription: '',
      commandType: '',
      difficulty: 'Beginner'
    })
    
    setShowUploadForm(false)
    toast.success('Training sample added successfully')
  }

  const handleDeleteDataset = (id: string) => {
    setCustomDatasets((current = []) => current.filter(d => d.id !== id))
    toast.success('Training sample removed')
  }

  const handleTestDataset = async (dataset: TrainingDataset) => {
    setPlayingId(dataset.id)
    
    toast.info('Simulating accent recognition test...')
    
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const success = Math.random() > 0.3
    const confidence = 0.7 + Math.random() * 0.25
    
    setPerformanceMetrics((current = {}) => {
      const existing = current[dataset.accentId] || {
        accentId: dataset.accentId,
        totalSamples: 0,
        correctRecognitions: 0,
        averageConfidence: 0,
        commonErrors: [],
        lastTested: Date.now()
      }

      const newTotal = existing.totalSamples + 1
      const newCorrect = existing.correctRecognitions + (success ? 1 : 0)
      const newAvgConfidence = (existing.averageConfidence * existing.totalSamples + confidence) / newTotal

      return {
        ...current,
        [dataset.accentId]: {
          ...existing,
          totalSamples: newTotal,
          correctRecognitions: newCorrect,
          averageConfidence: newAvgConfidence,
          lastTested: Date.now()
        }
      }
    })

    setPlayingId(null)

    if (success) {
      toast.success(`Recognition successful! Confidence: ${(confidence * 100).toFixed(1)}%`)
    } else {
      toast.error('Recognition failed - added to error analysis')
    }
  }

  const handleExportDatasets = () => {
    const exportData = {
      datasets: filteredDatasets,
      metrics: performanceMetrics,
      exportDate: new Date().toISOString(),
      totalSamples: filteredDatasets.length
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dialect-training-data-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success('Training datasets exported successfully')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-accent">
            <Database size={24} weight="fill" />
            <p className="text-sm text-muted-foreground">Total Samples</p>
          </div>
          <p className="text-3xl font-bold font-mono">{allDatasets.length}</p>
          <p className="text-xs text-muted-foreground">
            {customDatasets.length} custom + {PRESET_TRAINING_DATA.length} preset
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Target size={24} weight="fill" />
            <p className="text-sm text-muted-foreground">Dialect Coverage</p>
          </div>
          <p className="text-3xl font-bold font-mono">{accentCoverage.percentage}%</p>
          <Progress value={accentCoverage.percentage} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {accentCoverage.covered} of {accentCoverage.total} accents
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-accent">
            <CheckCircle size={24} weight="fill" />
            <p className="text-sm text-muted-foreground">Verified Samples</p>
          </div>
          <p className="text-3xl font-bold font-mono">
            {allDatasets.filter(d => d.verified).length}
          </p>
          <p className="text-xs text-muted-foreground">
            {Math.round((allDatasets.filter(d => d.verified).length / allDatasets.length) * 100)}% verified
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-secondary-foreground">
            <ChartBar size={24} weight="fill" />
            <p className="text-sm text-muted-foreground">Avg Quality</p>
          </div>
          <p className="text-3xl font-bold font-mono">
            {(allDatasets.reduce((sum, d) => sum + d.quality, 0) / allDatasets.length * 100).toFixed(0)}%
          </p>
        </Card>
      </div>

      <Tabs defaultValue="browse" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-card">
          <TabsTrigger value="browse" className="gap-2">
            <Database size={18} weight="fill" />
            Browse Datasets
          </TabsTrigger>
          <TabsTrigger value="upload" className="gap-2">
            <CloudArrowUp size={18} weight="fill" />
            Add Training Data
          </TabsTrigger>
          <TabsTrigger value="performance" className="gap-2">
            <ChartBar size={18} weight="fill" />
            Performance by Dialect
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search phraseology or transcription..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex gap-2">
                <Select value={selectedAccent} onValueChange={setSelectedAccent}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Filter by accent" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[400px]">
                    <SelectItem value="all">All Accents</SelectItem>
                    {ACCENT_PROFILES.map(accent => (
                      <SelectItem key={accent.id} value={accent.id}>
                        {accent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>

                <Button onClick={handleExportDatasets} variant="outline" className="gap-2">
                  <Download size={18} />
                  Export
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Showing {filteredDatasets.length} sample{filteredDatasets.length !== 1 ? 's' : ''}
              </span>
              {(searchQuery || selectedAccent !== 'all' || selectedDifficulty !== 'all') && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedAccent('all')
                    setSelectedDifficulty('all')
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          </Card>

          <ScrollArea className="h-[700px] pr-4">
            <div className="grid gap-4 md:grid-cols-2">
              {filteredDatasets.map(dataset => {
                const isCustom = dataset.id.startsWith('custom-')
                const metrics = performanceMetrics[dataset.accentId]

                return (
                  <Card key={dataset.id} className="p-6 space-y-4 hover:border-accent/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="text-xs">
                            {dataset.accentName}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {dataset.commandType}
                          </Badge>
                          {dataset.verified && (
                            <CheckCircle size={16} className="text-accent" weight="fill" />
                          )}
                          {isCustom && (
                            <Badge variant="default" className="text-xs">Custom</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{dataset.region}</p>
                      </div>
                      <Badge 
                        variant={dataset.difficulty === 'Beginner' ? 'secondary' : dataset.difficulty === 'Intermediate' ? 'default' : 'destructive'}
                        className="ml-2"
                      >
                        {dataset.difficulty}
                      </Badge>
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Phraseology:</p>
                        <div className="p-3 bg-accent/10 border border-accent/30 rounded-lg">
                          <p className="font-mono text-sm leading-relaxed">{dataset.phraseology}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Expected Transcription:</p>
                        <div className="p-3 bg-muted/30 border border-border rounded-lg">
                          <p className="font-mono text-xs">{dataset.transcription}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Waveform size={14} />
                        Quality: <span className="font-mono">{(dataset.quality * 100).toFixed(0)}%</span>
                      </span>
                      {dataset.duration && (
                        <span className="font-mono">{dataset.duration.toFixed(1)}s</span>
                      )}
                    </div>

                    {metrics && (
                      <Alert className="bg-muted/30">
                        <Info size={16} />
                        <AlertDescription className="text-xs">
                          Tested {metrics.totalSamples} times • {metrics.correctRecognitions} successful • 
                          Avg confidence: {(metrics.averageConfidence * 100).toFixed(0)}%
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleTestDataset(dataset)} 
                        disabled={playingId === dataset.id}
                        className="flex-1 gap-2"
                        variant="outline"
                      >
                        {playingId === dataset.id ? (
                          <>
                            <Pause size={18} weight="fill" />
                            Testing...
                          </>
                        ) : (
                          <>
                            <Play size={18} weight="fill" />
                            Test Recognition
                          </>
                        )}
                      </Button>
                      {isCustom && (
                        <Button 
                          onClick={() => handleDeleteDataset(dataset.id)}
                          variant="ghost"
                          size="icon"
                        >
                          <Trash size={18} />
                        </Button>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>

            {filteredDatasets.length === 0 && (
              <Card className="p-12 text-center">
                <Database size={48} className="mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-semibold text-muted-foreground">No training samples found</p>
                <p className="text-sm text-muted-foreground mt-2">
                  {searchQuery || selectedAccent !== 'all' || selectedDifficulty !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'Add your first training sample to get started'}
                </p>
              </Card>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="upload" className="space-y-6">
          <Card className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-1">Add Training Sample</h3>
              <p className="text-sm text-muted-foreground">
                Contribute dialect-specific training data to improve recognition accuracy
              </p>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Accent/Dialect *</label>
                <Select value={newDataset.accentId} onValueChange={(value) => setNewDataset(prev => ({ ...prev, accentId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select accent profile" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[400px]">
                    {ACCENT_PROFILES.map(accent => (
                      <SelectItem key={accent.id} value={accent.id}>
                        <div className="flex flex-col items-start">
                          <span>{accent.name}</span>
                          <span className="text-xs text-muted-foreground">{accent.region}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">ATC Phraseology *</label>
                <Textarea
                  placeholder="Enter the actual ATC phraseology as spoken..."
                  value={newDataset.phraseology}
                  onChange={(e) => setNewDataset(prev => ({ ...prev, phraseology: e.target.value }))}
                  className="font-mono min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Expected Transcription *</label>
                <Textarea
                  placeholder="Enter the correct transcription..."
                  value={newDataset.transcription}
                  onChange={(e) => setNewDataset(prev => ({ ...prev, transcription: e.target.value }))}
                  className="font-mono min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Command Type *</label>
                  <Input
                    placeholder="e.g., ALTITUDE_CLEARANCE"
                    value={newDataset.commandType}
                    onChange={(e) => setNewDataset(prev => ({ ...prev, commandType: e.target.value }))}
                    className="font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Difficulty Level</label>
                  <Select 
                    value={newDataset.difficulty} 
                    onValueChange={(value: 'Beginner' | 'Intermediate' | 'Advanced') => 
                      setNewDataset(prev => ({ ...prev, difficulty: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Alert>
                <Info size={16} />
                <AlertDescription className="text-sm">
                  Audio file upload coming soon. Currently supporting text-based training samples for phraseology patterns and accent characteristics.
                </AlertDescription>
              </Alert>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddDataset} className="gap-2 flex-1">
                <Plus size={18} weight="bold" />
                Add Training Sample
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setNewDataset({
                  accentId: '',
                  phraseology: '',
                  transcription: '',
                  commandType: '',
                  difficulty: 'Beginner'
                })}
              >
                Clear Form
              </Button>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Star size={20} className="text-accent" weight="fill" />
              <h3 className="font-semibold">Contribution Guidelines</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-accent mt-0.5">•</span>
                <span>Use authentic ICAO-standard ATC phraseology for accuracy</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent mt-0.5">•</span>
                <span>Include accent-specific pronunciation variations in the phraseology field</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent mt-0.5">•</span>
                <span>Provide clear, correct transcriptions for validation purposes</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent mt-0.5">•</span>
                <span>Focus on challenging phonological patterns specific to each dialect</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent mt-0.5">•</span>
                <span>Mark difficulty based on phraseology complexity and accent recognition challenges</span>
              </li>
            </ul>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <ScrollArea className="h-[800px] pr-4">
            <div className="space-y-4">
              {Object.entries(datasetStats)
                .sort((a, b) => b[1].count - a[1].count)
                .map(([accentId, stats]) => {
                  const accent = ACCENT_PROFILES.find(a => a.id === accentId)
                  const metrics = performanceMetrics[accentId]
                  
                  if (!accent) return null

                  const accuracy = metrics 
                    ? (metrics.correctRecognitions / metrics.totalSamples) * 100 
                    : 0

                  return (
                    <Card key={accentId} className="p-6 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <h3 className="font-semibold">{accent.name}</h3>
                          <p className="text-sm text-muted-foreground">{accent.region}</p>
                        </div>
                        <Badge variant="outline">
                          {stats.count} sample{stats.count !== 1 ? 's' : ''}
                        </Badge>
                      </div>

                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                          <p className="text-xs text-muted-foreground">Dataset Quality</p>
                          <div className="flex items-baseline gap-2">
                            <p className="text-2xl font-bold font-mono">
                              {(stats.avgQuality * 100).toFixed(0)}%
                            </p>
                          </div>
                          <Progress value={stats.avgQuality * 100} className="h-2" />
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs text-muted-foreground">Verified Samples</p>
                          <div className="flex items-baseline gap-2">
                            <p className="text-2xl font-bold font-mono">{stats.verified}</p>
                            <p className="text-sm text-muted-foreground">/ {stats.count}</p>
                          </div>
                          <Progress value={(stats.verified / stats.count) * 100} className="h-2" />
                        </div>

                        {metrics && (
                          <div className="space-y-2">
                            <p className="text-xs text-muted-foreground">Recognition Accuracy</p>
                            <div className="flex items-baseline gap-2">
                              <p className="text-2xl font-bold font-mono">{accuracy.toFixed(0)}%</p>
                            </div>
                            <Progress value={accuracy} className="h-2" />
                          </div>
                        )}
                      </div>

                      {metrics && (
                        <div className="grid gap-3 md:grid-cols-2 pt-2 border-t border-border">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Test Statistics</p>
                            <div className="flex gap-4 text-sm">
                              <span>
                                <span className="text-muted-foreground">Tests:</span>{' '}
                                <span className="font-mono">{metrics.totalSamples}</span>
                              </span>
                              <span>
                                <span className="text-muted-foreground">Success:</span>{' '}
                                <span className="font-mono">{metrics.correctRecognitions}</span>
                              </span>
                              <span>
                                <span className="text-muted-foreground">Avg Confidence:</span>{' '}
                                <span className="font-mono">{(metrics.averageConfidence * 100).toFixed(0)}%</span>
                              </span>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Last Tested</p>
                            <p className="text-sm">
                              {new Date(metrics.lastTested).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground mb-2">Model Optimizations</p>
                        <div className="flex flex-wrap gap-2">
                          {accent.modelOptimizations.map((opt, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {opt}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Common Challenges</p>
                        <div className="flex flex-wrap gap-2">
                          {accent.commonChallenges.map((challenge, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {challenge}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </Card>
                  )
                })}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}
