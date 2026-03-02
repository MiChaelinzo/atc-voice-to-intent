import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ProcessedCommand } from '@/App'
import { useMemo, useState } from 'react'
import LanguageAnalytics from './LanguageAnalytics'
import AccentPerformanceTrends from './AccentPerformanceTrends'
import ChannelComparison from './ChannelComparison'
import DrillDownComparison from './DrillDownComparison'
import { ChartBar, Globe, TrendUp, ArrowsLeftRight, Funnel } from '@phosphor-icons/react'

interface AnalyticsProps {
  commandHistory: ProcessedCommand[]
}

export default function Analytics({ commandHistory }: AnalyticsProps) {
  const [activeTab, setActiveTab] = useState('overview')
  
  const analytics = useMemo(() => {
    if (commandHistory.length === 0) {
      return {
        totalProcessed: 0,
        avgConfidence: 0,
        vhfCount: 0,
        hfCount: 0,
        flaggedCount: 0,
        accentDistribution: {} as Record<string, number>,
        commandTypeDistribution: {} as Record<string, number>,
        vhfAvgConfidence: 0,
        hfAvgConfidence: 0,
        highConfidenceCount: 0,
        mediumConfidenceCount: 0,
        lowConfidenceCount: 0
      }
    }

    const totalProcessed = commandHistory.length
    const avgConfidence = commandHistory.reduce((sum, cmd) => sum + cmd.confidence, 0) / totalProcessed
    const vhfCommands = commandHistory.filter(cmd => cmd.channelType === 'VHF')
    const hfCommands = commandHistory.filter(cmd => cmd.channelType === 'HF')
    const vhfCount = vhfCommands.length
    const hfCount = hfCommands.length
    const flaggedCount = commandHistory.filter(cmd => cmd.flagged).length

    const vhfAvgConfidence = vhfCount > 0 
      ? vhfCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / vhfCount 
      : 0
    const hfAvgConfidence = hfCount > 0 
      ? hfCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / hfCount 
      : 0

    const accentDistribution: Record<string, number> = {}
    const commandTypeDistribution: Record<string, number> = {}

    commandHistory.forEach(cmd => {
      accentDistribution[cmd.accent] = (accentDistribution[cmd.accent] || 0) + 1
      cmd.commands.forEach(command => {
        commandTypeDistribution[command.type] = (commandTypeDistribution[command.type] || 0) + 1
      })
    })

    const highConfidenceCount = commandHistory.filter(cmd => cmd.confidence >= 0.85).length
    const mediumConfidenceCount = commandHistory.filter(cmd => cmd.confidence >= 0.70 && cmd.confidence < 0.85).length
    const lowConfidenceCount = commandHistory.filter(cmd => cmd.confidence < 0.70).length

    return {
      totalProcessed,
      avgConfidence,
      vhfCount,
      hfCount,
      flaggedCount,
      accentDistribution,
      commandTypeDistribution,
      vhfAvgConfidence,
      hfAvgConfidence,
      highConfidenceCount,
      mediumConfidenceCount,
      lowConfidenceCount
    }
  }, [commandHistory])

  if (commandHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <p className="text-lg font-semibold text-muted-foreground">No Data Available</p>
          <p className="text-sm text-muted-foreground">Process ATC communications to view performance analytics</p>
        </div>
      </Card>
    )
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full max-w-4xl grid-cols-5 bg-card">
        <TabsTrigger value="overview" className="gap-2">
          <ChartBar size={18} weight="fill" />
          Overview
        </TabsTrigger>
        <TabsTrigger value="comparison" className="gap-2">
          <ArrowsLeftRight size={18} weight="fill" />
          VHF vs HF
        </TabsTrigger>
        <TabsTrigger value="drilldown" className="gap-2">
          <Funnel size={18} weight="fill" />
          Drill-Down
        </TabsTrigger>
        <TabsTrigger value="trends" className="gap-2">
          <TrendUp size={18} weight="fill" />
          Trends
        </TabsTrigger>
        <TabsTrigger value="language" className="gap-2">
          <Globe size={18} weight="fill" />
          Language & Accent
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Total Processed</p>
          <p className="text-3xl font-bold font-mono">{analytics.totalProcessed}</p>
        </Card>

        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Avg Confidence</p>
          <p className="text-3xl font-bold font-mono">
            {(analytics.avgConfidence * 100).toFixed(1)}%
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Flagged for Review</p>
          <p className="text-3xl font-bold font-mono text-warning">{analytics.flaggedCount}</p>
        </Card>

        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Success Rate</p>
          <p className="text-3xl font-bold font-mono text-accent">
            {((analytics.totalProcessed - analytics.flaggedCount) / analytics.totalProcessed * 100).toFixed(1)}%
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-1">Channel Performance</h3>
            <p className="text-xs text-muted-foreground">Performance breakdown by communication type</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">VHF</Badge>
                  <span className="text-sm text-muted-foreground">{analytics.vhfCount} communications</span>
                </div>
                <span className="font-mono font-semibold">
                  {(analytics.vhfAvgConfidence * 100).toFixed(1)}%
                </span>
              </div>
              <Progress value={analytics.vhfAvgConfidence * 100} className="h-2" />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">HF</Badge>
                  <span className="text-sm text-muted-foreground">{analytics.hfCount} communications</span>
                </div>
                <span className="font-mono font-semibold">
                  {(analytics.hfAvgConfidence * 100).toFixed(1)}%
                </span>
              </div>
              <Progress value={analytics.hfAvgConfidence * 100} className="h-2" />
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-3">
              Benchmark: 70% accuracy target for high-variance environments
            </p>
            <div className="relative h-2 bg-muted rounded-full overflow-hidden">
              <div className="absolute left-[70%] top-0 bottom-0 w-px bg-accent z-10" />
              <div 
                className="h-full bg-accent rounded-full transition-all duration-500"
                style={{ width: `${Math.min(analytics.avgConfidence * 100, 100)}%` }}
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-1">Confidence Distribution</h3>
            <p className="text-xs text-muted-foreground">Classification of recognition quality</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-accent" />
                <span className="text-sm">High (≥85%)</span>
              </div>
              <span className="font-mono font-semibold">{analytics.highConfidenceCount}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-warning" />
                <span className="text-sm">Medium (70-84%)</span>
              </div>
              <span className="font-mono font-semibold">{analytics.mediumConfidenceCount}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive" />
                <span className="text-sm">Low (&lt;70%)</span>
              </div>
              <span className="font-mono font-semibold">{analytics.lowConfidenceCount}</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-1">Accent Distribution</h3>
            <p className="text-xs text-muted-foreground">Regional accent handling performance</p>
          </div>

          <div className="space-y-3">
            {Object.entries(analytics.accentDistribution)
              .sort((a, b) => b[1] - a[1])
              .map(([accent, count]) => (
                <div key={accent} className="flex items-center justify-between">
                  <span className="text-sm">{accent}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-muted rounded-full h-2">
                      <div 
                        className="bg-accent h-full rounded-full transition-all duration-500"
                        style={{ width: `${(count / analytics.totalProcessed) * 100}%` }}
                      />
                    </div>
                    <span className="font-mono text-sm w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-1">Command Types</h3>
            <p className="text-xs text-muted-foreground">Extracted command classification</p>
          </div>

          <div className="space-y-3">
            {Object.entries(analytics.commandTypeDistribution)
              .sort((a, b) => b[1] - a[1])
              .map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-xs">{type.replace(/_/g, ' ')}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-full rounded-full transition-all duration-500"
                        style={{ 
                          width: `${(count / Object.values(analytics.commandTypeDistribution).reduce((a, b) => a + b, 0)) * 100}%` 
                        }}
                      />
                    </div>
                    <span className="font-mono text-sm w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      </div>
      </TabsContent>

      <TabsContent value="comparison" className="mt-6">
        <ChannelComparison commandHistory={commandHistory} />
      </TabsContent>

      <TabsContent value="drilldown" className="mt-6">
        <DrillDownComparison commandHistory={commandHistory} />
      </TabsContent>

      <TabsContent value="trends">
        <AccentPerformanceTrends commandHistory={commandHistory} />
      </TabsContent>

      <TabsContent value="language">
        <LanguageAnalytics commandHistory={commandHistory} />
      </TabsContent>
    </Tabs>
  )
}
