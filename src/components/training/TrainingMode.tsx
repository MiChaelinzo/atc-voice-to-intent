import { useState, useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { 
  GraduationCap, 
  Play, 
  CheckCircle, 
  XCircle,
  ArrowRight,
  Trophy,
  Star,
  Target,
  BookOpen,
  Database
} from '@phosphor-icons/react'
import { useKV } from '@github/spark/hooks'
import DialectDatasets from './DialectDatasets'

interface TrainingModule {
  id: string
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  title: string
  description: string
  phraseology: string
  correctAnswer: {
    type: string
    parameters: Record<string, any>
  }
  hints: string[]
  commonMistakes: string[]
}

const TRAINING_MODULES: TrainingModule[] = [
  {
    id: 'alt-clear-1',
    category: 'Altitude Clearances',
    difficulty: 'Beginner',
    title: 'Basic Climb Clearance',
    description: 'Identify altitude clearance with climb instruction',
    phraseology: 'Singapore 52, climb and maintain flight level three-five-zero',
    correctAnswer: {
      type: 'ALTITUDE_CLEARANCE',
      parameters: { callsign: 'SIA52', targetFL: 350, action: 'climb_maintain' }
    },
    hints: [
      'Listen for the callsign at the start',
      '"climb and maintain" indicates an altitude clearance',
      'Flight levels are read as individual digits'
    ],
    commonMistakes: [
      'Confusing "three-five-zero" with 3500 feet',
      'Missing the "climb and maintain" action',
      'Incorrect callsign format'
    ]
  },
  {
    id: 'alt-clear-2',
    category: 'Altitude Clearances',
    difficulty: 'Intermediate',
    title: 'Descent with Speed Restriction',
    description: 'Identify altitude clearance with additional speed constraint',
    phraseology: 'Cathay 714, descend flight level two-four-zero, maintain speed two-five-zero knots',
    correctAnswer: {
      type: 'ALTITUDE_CLEARANCE',
      parameters: { callsign: 'CPA714', targetFL: 240, action: 'descend', speedRestriction: 250 }
    },
    hints: [
      'Multiple instructions in one transmission',
      'Flight level and speed given separately',
      'Speed in knots follows altitude instruction'
    ],
    commonMistakes: [
      'Missing the speed restriction',
      'Confusing flight level with speed',
      'Incorrect action type'
    ]
  },
  {
    id: 'heading-1',
    category: 'Heading Instructions',
    difficulty: 'Beginner',
    title: 'Simple Heading Change',
    description: 'Identify heading instruction with turn direction',
    phraseology: 'Emirates 345, turn left heading two-seven-zero',
    correctAnswer: {
      type: 'HEADING_INSTRUCTION',
      parameters: { callsign: 'UAE345', heading: 270, direction: 'left' }
    },
    hints: [
      'Listen for "turn left" or "turn right"',
      'Heading follows the turn direction',
      'Headings are always three digits'
    ],
    commonMistakes: [
      'Missing the turn direction',
      'Incorrect heading value',
      'Confusing heading with altitude'
    ]
  },
  {
    id: 'position-1',
    category: 'Position Reports',
    difficulty: 'Advanced',
    title: 'Complete Position Report',
    description: 'Parse complex position report with multiple waypoints',
    phraseology: 'Singapore Radio, Qantas 12, position POLIN, time 0845, flight level three-five-zero, estimating SAMKO at 0912',
    correctAnswer: {
      type: 'POSITION_REPORT',
      parameters: { 
        callsign: 'QFA12', 
        position: 'POLIN', 
        time: '0845', 
        flightLevel: 350,
        nextWaypoint: 'SAMKO',
        eta: '0912'
      }
    },
    hints: [
      'Multiple data points in sequence',
      'Waypoint names are always in capitals',
      'Time format is 24-hour without separator'
    ],
    commonMistakes: [
      'Missing waypoint names',
      'Incorrect time format',
      'Confusing current position with next waypoint'
    ]
  },
  {
    id: 'freq-1',
    category: 'Frequency Changes',
    difficulty: 'Intermediate',
    title: 'Handoff Instruction',
    description: 'Extract frequency change and next controller station',
    phraseology: 'Air India 412, contact Singapore Approach on one-two-four decimal three',
    correctAnswer: {
      type: 'FREQUENCY_CHANGE',
      parameters: { callsign: 'AIC412', nextStation: 'Singapore Approach', frequency: '124.3' }
    },
    hints: [
      'Listen for "contact" keyword',
      'Frequency format uses "decimal" for the separator',
      'Station name comes before frequency'
    ],
    commonMistakes: [
      'Missing the station name',
      'Incorrect frequency format',
      'Confusing with altitude clearance'
    ]
  },
  {
    id: 'radar-1',
    category: 'Radar Contact',
    difficulty: 'Beginner',
    title: 'Establishing Radar Contact',
    description: 'Identify radar contact establishment',
    phraseology: 'Malaysian 370, radar contact, maintain current heading and altitude',
    correctAnswer: {
      type: 'RADAR_CONTACT',
      parameters: { callsign: 'MAS370', instruction: 'maintain_current' }
    },
    hints: [
      '"radar contact" is the key phrase',
      'Often followed by additional instructions',
      'Establishes that aircraft is under radar control'
    ],
    commonMistakes: [
      'Missing the radar contact acknowledgment',
      'Confusing with position report',
      'Not identifying follow-up instructions'
    ]
  }
]

export default function TrainingMode() {
  const [activeTab, setActiveTab] = useState('modules')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [currentModule, setCurrentModule] = useState<TrainingModule | null>(null)
  const [userAnswer, setUserAnswer] = useState<string>('')
  const [showHints, setShowHints] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const [completedModules = {}, setCompletedModules] = useKV<Record<string, boolean>>('training-completed', {})
  const [trainingScore = {}, setTrainingScore] = useKV<Record<string, { correct: number; attempts: number }>>('training-scores', {})

  const categories = useMemo(() => {
    const cats = new Set<string>()
    TRAINING_MODULES.forEach(m => cats.add(m.category))
    return Array.from(cats)
  }, [])

  const filteredModules = useMemo(() => {
    return TRAINING_MODULES.filter(m => {
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false
      if (selectedDifficulty !== 'all' && m.difficulty !== selectedDifficulty) return false
      return true
    })
  }, [selectedCategory, selectedDifficulty])

  const overallProgress = useMemo(() => {
    const completed = Object.keys(completedModules).filter(k => completedModules[k]).length
    return Math.round((completed / TRAINING_MODULES.length) * 100)
  }, [completedModules])

  const overallAccuracy = useMemo(() => {
    const scores = Object.values(trainingScore)
    if (scores.length === 0) return 0
    const totalCorrect = scores.reduce((sum, s) => sum + s.correct, 0)
    const totalAttempts = scores.reduce((sum, s) => sum + s.attempts, 0)
    return totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0
  }, [trainingScore])

  const startModule = (module: TrainingModule) => {
    setCurrentModule(module)
    setUserAnswer('')
    setShowHints(false)
    setShowAnswer(false)
  }

  const submitAnswer = () => {
    if (!currentModule) return

    const correct = userAnswer.trim().toLowerCase().includes(currentModule.correctAnswer.type.toLowerCase())
    
    setTrainingScore((current = {}) => ({
      ...current,
      [currentModule.id]: {
        correct: (current[currentModule.id]?.correct || 0) + (correct ? 1 : 0),
        attempts: (current[currentModule.id]?.attempts || 0) + 1
      }
    }))

    if (correct) {
      setCompletedModules((current = {}) => ({
        ...current,
        [currentModule.id]: true
      }))
      toast.success('Correct! Well done!')
      setShowAnswer(true)
    } else {
      toast.error('Not quite right. Try again or view hints.')
    }
  }

  const skipModule = () => {
    setShowAnswer(true)
    toast.info('Answer revealed')
  }

  if (currentModule) {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="outline" className="mb-2">
                  {currentModule.category}
                </Badge>
                <h2 className="text-lg font-semibold">{currentModule.title}</h2>
                <p className="text-sm text-muted-foreground mt-1">{currentModule.description}</p>
              </div>
              <Badge 
                variant={currentModule.difficulty === 'Beginner' ? 'secondary' : currentModule.difficulty === 'Intermediate' ? 'default' : 'destructive'}
              >
                {currentModule.difficulty}
              </Badge>
            </div>

            <Separator />

            <div className="space-y-2">
              <label className="text-sm font-medium">ATC Phraseology</label>
              <div className="p-4 bg-accent/10 border border-accent rounded-lg">
                <p className="font-mono text-sm leading-relaxed">{currentModule.phraseology}</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Your Answer</label>
              <textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                className="w-full p-3 bg-muted/30 border border-border rounded-lg font-mono text-sm min-h-[100px] resize-none"
                placeholder="Type the command type and parameters you identified..."
                disabled={showAnswer}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={submitAnswer} disabled={!userAnswer.trim() || showAnswer} className="gap-2 flex-1">
                <CheckCircle size={18} weight="fill" />
                Submit Answer
              </Button>
              <Button variant="outline" onClick={() => setShowHints(!showHints)} disabled={showAnswer}>
                {showHints ? 'Hide' : 'Show'} Hints
              </Button>
              <Button variant="ghost" onClick={skipModule} disabled={showAnswer}>
                Skip
              </Button>
            </div>

            <Button variant="outline" onClick={() => setCurrentModule(null)} className="w-full gap-2">
              <ArrowRight size={18} />
              Back to Modules
            </Button>
          </Card>
        </div>

        <div className="space-y-6">
          {showHints && !showAnswer && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Target size={20} className="text-accent" />
                <h3 className="font-semibold">Hints</h3>
              </div>
              <ul className="space-y-2">
                {currentModule.hints.map((hint, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <Star size={16} className="text-accent mt-0.5 flex-shrink-0" weight="fill" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {showAnswer && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle size={20} className="text-accent" weight="fill" />
                <h3 className="font-semibold">Correct Answer</h3>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Command Type:</p>
                  <Badge variant="outline" className="font-mono">
                    {currentModule.correctAnswer.type}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2">Parameters:</p>
                  <div className="p-3 bg-muted/30 rounded-lg border border-border">
                    <pre className="text-xs font-mono">
                      {JSON.stringify(currentModule.correctAnswer.parameters, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-2">Common Mistakes:</h4>
                <ul className="space-y-2">
                  {currentModule.commonMistakes.map((mistake, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <XCircle size={16} className="mt-0.5 flex-shrink-0" />
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          )}

          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen size={20} className="text-primary" />
              <h3 className="font-semibold">Learning Resources</h3>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• ICAO Standard Phraseology Guide</p>
              <p>• Command Type Classification Reference</p>
              <p>• Parameter Extraction Best Practices</p>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full max-w-md grid-cols-2 bg-card">
        <TabsTrigger value="modules" className="gap-2">
          <GraduationCap size={18} weight="fill" />
          Training Modules
        </TabsTrigger>
        <TabsTrigger value="datasets" className="gap-2">
          <Database size={18} weight="fill" />
          Dialect Datasets
        </TabsTrigger>
      </TabsList>

      <TabsContent value="modules" className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-accent">
            <Trophy size={24} weight="fill" />
            <p className="text-sm text-muted-foreground">Overall Progress</p>
          </div>
          <p className="text-3xl font-bold font-mono">{overallProgress}%</p>
          <Progress value={overallProgress} className="h-2" />
        </Card>

        <Card className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Target size={24} weight="fill" />
            <p className="text-sm text-muted-foreground">Accuracy Rate</p>
          </div>
          <p className="text-3xl font-bold font-mono">{overallAccuracy}%</p>
        </Card>

        <Card className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-secondary-foreground">
            <GraduationCap size={24} weight="fill" />
            <p className="text-sm text-muted-foreground">Modules Completed</p>
          </div>
          <p className="text-3xl font-bold font-mono">
            {Object.keys(completedModules).filter(k => completedModules[k]).length}/{TRAINING_MODULES.length}
          </p>
        </Card>
      </div>

      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold mb-1">Training Modules</h2>
          <p className="text-sm text-muted-foreground">Practice ATC command recognition and extraction</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Filter by Category</label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Filter by Difficulty</label>
            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediate">Intermediate</SelectItem>
                <SelectItem value="Advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <ScrollArea className="h-[600px] pr-4">
        <div className="grid gap-4 md:grid-cols-2">
          {filteredModules.map(module => {
            const isCompleted = completedModules[module.id]
            const score = trainingScore[module.id]
            const accuracy = score ? Math.round((score.correct / score.attempts) * 100) : 0

            return (
              <Card key={module.id} className="p-6 space-y-4 hover:border-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {module.category}
                      </Badge>
                      {isCompleted && (
                        <CheckCircle size={16} className="text-accent" weight="fill" />
                      )}
                    </div>
                    <h3 className="font-semibold">{module.title}</h3>
                    <p className="text-sm text-muted-foreground">{module.description}</p>
                  </div>
                  <Badge 
                    variant={module.difficulty === 'Beginner' ? 'secondary' : module.difficulty === 'Intermediate' ? 'default' : 'destructive'}
                    className="ml-2"
                  >
                    {module.difficulty}
                  </Badge>
                </div>

                {score && (
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-muted-foreground">
                      Attempts: <span className="font-mono">{score.attempts}</span>
                    </span>
                    <span className="text-muted-foreground">
                      Accuracy: <span className="font-mono">{accuracy}%</span>
                    </span>
                  </div>
                )}

                <Button onClick={() => startModule(module)} className="w-full gap-2" variant="outline">
                  <Play size={18} weight="fill" />
                  {isCompleted ? 'Practice Again' : 'Start Module'}
                </Button>
              </Card>
            )
          })}
        </div>
      </ScrollArea>

      {filteredModules.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-lg font-semibold text-muted-foreground">No modules match your filters</p>
          <p className="text-sm text-muted-foreground mt-2">Try adjusting your category or difficulty selection</p>
        </Card>
      )}
      </TabsContent>

      <TabsContent value="datasets" className="space-y-6">
        <DialectDatasets />
      </TabsContent>
    </Tabs>
  )
}
