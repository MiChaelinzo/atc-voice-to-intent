import { useState } from 'react'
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
  Chats
} from '@phosphor-icons/react'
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
import { useKV } from '@github/spark/hooks'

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

  const addToHistory = (command: ProcessedCommand) => {
    setCommandHistory((current = []) => [command, ...current].slice(0, 100))
  }

  const addBatchToHistory = (commands: ProcessedCommand[]) => {
    setCommandHistory((current = []) => [...commands, ...current].slice(0, 100))
  }

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <ThemeController />
      <Toaster />
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 relative">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Airplane size={28} weight="bold" className="text-accent" />
              <div>
                <h1 className="text-2xl font-bold tracking-tight">AIR Lab ATC</h1>
                <p className="text-xs text-muted-foreground">Voice Command Recognition & Translation</p>
              </div>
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
