import { useState, useEffect } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Toaster } from '@/components/ui/sonner'
import { 
  Microphone, 
  ChartBar, 
  ClockCounterClockwise, 
  Airplane, 
  Stack, 
  CheckSquareOffset, 
  FunnelSimple,
  Gauge,
  Download,
  GraduationCap,
  Users,
  Chats,
  SignOut,
  User
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import VoiceInput from '@/components/voice/VoiceInput'
import Analytics from '@/components/analytics/Analytics'
import History from '@/components/history/History'
import BatchProcessor from '@/components/batch/BatchProcessor'
import QualityAssurance from '@/components/qa/QualityAssurance'
import AdvancedHistoryFilter from '@/components/history/AdvancedHistoryFilter'
import PerformanceMonitor from '@/components/monitoring/PerformanceMonitor'
import ExportCenter from '@/components/export/ExportCenter'
import TrainingMode from '@/components/training/TrainingMode'
import CollaborationHub from '@/components/collaboration/CollaborationHub'
import ChatInterface from '@/components/chatbot/ChatInterface'
import ThemeController from '@/components/background/ThemeController'
import WelcomePage from '@/components/auth/WelcomePage'
import { useKV } from '@github/spark/hooks'
import { toast } from 'sonner'

export interface ProcessedCommand {
  id: string
  timestamp: number
  channelType: 'VHF' | 'HF'
  accent: string
  transcription: string
  confidence: number
  audioQuality: number
  commands: ExtractedCommand[]
  flagged: boolean
}

export interface ExtractedCommand {
  type: string
  parameters: Record<string, any>
  confidence: number
  rawText: string
}

function App() {
  const [activeTab, setActiveTab] = useState('voice')
  const [commandHistory = [], setCommandHistory] = useKV<ProcessedCommand[]>('atc-command-history', [])
  const [hasCompletedOnboarding = false, setHasCompletedOnboarding] = useKV<boolean>('atc-onboarding-complete', false)
  const [currentUser, setCurrentUser] = useKV<any>('atc-current-user', null)

  useEffect(() => {
    const initializeDemoUser = async () => {
      const users = await window.spark.kv.get<any[]>('atc-users') || []
      if (users.length === 0) {
        await window.spark.kv.set('atc-users', [{
          id: 'demo-user',
          name: 'Demo Controller',
          email: 'controller@airlab.sg',
          password: 'demo123',
          role: 'controller',
          createdAt: Date.now()
        }])
      }
    }
    initializeDemoUser()
  }, [])

  const addToHistory = (command: ProcessedCommand) => {
    setCommandHistory((current = []) => [command, ...current].slice(0, 100))
  }

  const addBatchToHistory = (commands: ProcessedCommand[]) => {
    setCommandHistory((current = []) => [...commands, ...current].slice(0, 100))
  }

  const handleOnboardingComplete = () => {
    setHasCompletedOnboarding(true)
  }

  const handleLogout = () => {
    setCurrentUser(null)
    toast.success('Logged out successfully')
  }

  if (!hasCompletedOnboarding) {
    return <WelcomePage onComplete={handleOnboardingComplete} />
  }

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <ThemeController />
      <Toaster />
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 relative">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Airplane size={28} weight="bold" className="text-accent" />
              <div>
                <h1 className="text-2xl font-bold tracking-tight">AIR Lab ATC</h1>
                <p className="text-xs text-muted-foreground">Voice Command Recognition & Translation</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {currentUser && (
                <div className="hidden md:flex items-center gap-2 text-sm">
                  <div className="text-right">
                    <div className="font-medium">{currentUser.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">{currentUser.role}</div>
                  </div>
                </div>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="rounded-full">
                    <User size={20} weight="bold" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    {currentUser ? (
                      <div>
                        <div className="font-semibold">{currentUser.name}</div>
                        <div className="text-xs text-muted-foreground">{currentUser.email}</div>
                        <div className="text-xs text-muted-foreground capitalize mt-1">{currentUser.role}</div>
                      </div>
                    ) : (
                      'Guest User'
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {currentUser && (
                    <DropdownMenuItem onClick={handleLogout} className="gap-2">
                      <SignOut size={16} />
                      Sign Out
                    </DropdownMenuItem>
                  )}
                  {!currentUser && (
                    <DropdownMenuItem onClick={() => setHasCompletedOnboarding(false)} className="gap-2">
                      <User size={16} />
                      Sign In
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6 relative z-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-full grid-cols-11 bg-card">
            <TabsTrigger value="voice" className="gap-2">
              <Microphone size={18} weight="fill" />
              Voice
            </TabsTrigger>
            <TabsTrigger value="chat" className="gap-2">
              <Chats size={18} weight="fill" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="batch" className="gap-2">
              <Stack size={18} weight="fill" />
              Batch
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <ChartBar size={18} weight="fill" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <ClockCounterClockwise size={18} weight="fill" />
              History
            </TabsTrigger>
            <TabsTrigger value="search" className="gap-2">
              <FunnelSimple size={18} weight="fill" />
              Search
            </TabsTrigger>
            <TabsTrigger value="qa" className="gap-2">
              <CheckSquareOffset size={18} weight="fill" />
              QA
            </TabsTrigger>
            <TabsTrigger value="monitor" className="gap-2">
              <Gauge size={18} weight="fill" />
              Monitor
            </TabsTrigger>
            <TabsTrigger value="export" className="gap-2">
              <Download size={18} weight="fill" />
              Export
            </TabsTrigger>
            <TabsTrigger value="training" className="gap-2">
              <GraduationCap size={18} weight="fill" />
              Training
            </TabsTrigger>
            <TabsTrigger value="collab" className="gap-2">
              <Users size={18} weight="fill" />
              Collab
            </TabsTrigger>
          </TabsList>

          <TabsContent value="voice" className="mt-6">
            <VoiceInput onCommandProcessed={addToHistory} />
          </TabsContent>

          <TabsContent value="chat" className="mt-6">
            <ChatInterface />
          </TabsContent>

          <TabsContent value="batch" className="mt-6">
            <BatchProcessor onBatchComplete={addBatchToHistory} />
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <Analytics commandHistory={commandHistory} />
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <History commandHistory={commandHistory} />
          </TabsContent>

          <TabsContent value="search" className="mt-6">
            <AdvancedHistoryFilter commandHistory={commandHistory} />
          </TabsContent>

          <TabsContent value="qa" className="mt-6">
            <QualityAssurance commandHistory={commandHistory} />
          </TabsContent>

          <TabsContent value="monitor" className="mt-6">
            <PerformanceMonitor commandHistory={commandHistory} />
          </TabsContent>

          <TabsContent value="export" className="mt-6">
            <ExportCenter commandHistory={commandHistory} />
          </TabsContent>

          <TabsContent value="training" className="mt-6">
            <TrainingMode />
          </TabsContent>

          <TabsContent value="collab" className="mt-6">
            <CollaborationHub commandHistory={commandHistory} />
          </TabsContent>
        </Tabs>
      </main>

      <footer className="border-t border-border mt-12 py-6 relative z-10">
        <div className="container mx-auto px-6">
          <p className="text-xs text-muted-foreground text-center">
            Proof-of-Concept Demonstration • Phase 1 Prototype • Not for Operational Use
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
