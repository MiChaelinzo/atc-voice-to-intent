import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ProcessedCommand } from '@/App'
import { useMemo } from 'react'
import { Globe, TrendUp, Target, WarningCircle, CheckCircle } from '@phosphor-icons/react'
import { ACCENT_PROFILES } from '@/components/voice/LanguageAccentSelector'

interface LanguageAnalyticsProps {
  commandHistory: ProcessedCommand[]
}

interface AccentPerformance {
  accent: string
  totalCommands: number
  avgConfidence: number
  avgAudioQuality: number
  successRate: number
  flaggedCount: number
  vhfCount: number
  hfCount: number
  vhfAvgConfidence: number
  hfAvgConfidence: number
  commandTypes: Record<string, number>
  confidenceDistribution: {
    high: number
    medium: number
    low: number
  }
}

interface ChannelAccentPerformance {
  accent: string
  channel: 'VHF' | 'HF'
  count: number
  avgConfidence: number
  avgAudioQuality: number
  successRate: number
}

export default function LanguageAnalytics({ commandHistory }: LanguageAnalyticsProps) {
  const analytics = useMemo(() => {
    if (commandHistory.length === 0) {
      return {
        accentPerformance: [] as AccentPerformance[],
        channelAccentPerformance: [] as ChannelAccentPerformance[],
        totalAccents: 0,
        overallAvgConfidence: 0,
        bestPerformingAccent: null as AccentPerformance | null,
        worstPerformingAccent: null as AccentPerformance | null
      }
    }

    const accentMap = new Map<string, ProcessedCommand[]>()
    
    commandHistory.forEach(cmd => {
      const existing = accentMap.get(cmd.accent) || []
      accentMap.set(cmd.accent, [...existing, cmd])
    })

    const accentPerformance: AccentPerformance[] = Array.from(accentMap.entries()).map(([accent, commands]) => {
      const totalCommands = commands.length
      const avgConfidence = commands.reduce((sum, cmd) => sum + cmd.confidence, 0) / totalCommands
      const avgAudioQuality = commands.reduce((sum, cmd) => sum + cmd.audioQuality, 0) / totalCommands
      const flaggedCount = commands.filter(cmd => cmd.flagged).length
      const successRate = ((totalCommands - flaggedCount) / totalCommands) * 100

      const vhfCommands = commands.filter(cmd => cmd.channelType === 'VHF')
      const hfCommands = commands.filter(cmd => cmd.channelType === 'HF')
      const vhfCount = vhfCommands.length
      const hfCount = hfCommands.length
      
      const vhfAvgConfidence = vhfCount > 0
        ? vhfCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / vhfCount
        : 0
      const hfAvgConfidence = hfCount > 0
        ? hfCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / hfCount
        : 0

      const commandTypes: Record<string, number> = {}
      commands.forEach(cmd => {
        cmd.commands.forEach(command => {
          commandTypes[command.type] = (commandTypes[command.type] || 0) + 1
        })
      })

      const confidenceDistribution = {
        high: commands.filter(cmd => cmd.confidence >= 0.85).length,
        medium: commands.filter(cmd => cmd.confidence >= 0.70 && cmd.confidence < 0.85).length,
        low: commands.filter(cmd => cmd.confidence < 0.70).length
      }

      return {
        accent,
        totalCommands,
        avgConfidence,
        avgAudioQuality,
        successRate,
        flaggedCount,
        vhfCount,
        hfCount,
        vhfAvgConfidence,
        hfAvgConfidence,
        commandTypes,
        confidenceDistribution
      }
    }).sort((a, b) => b.totalCommands - a.totalCommands)

    const channelAccentMap = new Map<string, ProcessedCommand[]>()
    commandHistory.forEach(cmd => {
      const key = `${cmd.accent}-${cmd.channelType}`
      const existing = channelAccentMap.get(key) || []
      channelAccentMap.set(key, [...existing, cmd])
    })

    const channelAccentPerformance: ChannelAccentPerformance[] = Array.from(channelAccentMap.entries()).map(([key, commands]) => {
      const [accent, channel] = key.split('-')
      const count = commands.length
      const avgConfidence = commands.reduce((sum, cmd) => sum + cmd.confidence, 0) / count
      const avgAudioQuality = commands.reduce((sum, cmd) => sum + cmd.audioQuality, 0) / count
      const flaggedCount = commands.filter(cmd => cmd.flagged).length
      const successRate = ((count - flaggedCount) / count) * 100

      return {
        accent,
        channel: channel as 'VHF' | 'HF',
        count,
        avgConfidence,
        avgAudioQuality,
        successRate
      }
    })

    const overallAvgConfidence = commandHistory.reduce((sum, cmd) => sum + cmd.confidence, 0) / commandHistory.length

    const sorted = [...accentPerformance].sort((a, b) => b.avgConfidence - a.avgConfidence)
    const bestPerformingAccent = sorted[0] || null
    const worstPerformingAccent = sorted[sorted.length - 1] || null

    return {
      accentPerformance,
      channelAccentPerformance,
      totalAccents: accentMap.size,
      overallAvgConfidence,
      bestPerformingAccent,
      worstPerformingAccent
    }
  }, [commandHistory])

  if (commandHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <Globe size={48} weight="duotone" className="text-muted-foreground mx-auto" />
          <p className="text-lg font-semibold text-muted-foreground">No Language Data Available</p>
          <p className="text-sm text-muted-foreground">Process ATC communications to view language and accent performance analytics</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Accents Detected</p>
          <p className="text-3xl font-bold font-mono">{analytics.totalAccents}</p>
        </Card>

        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Overall Confidence</p>
          <p className="text-3xl font-bold font-mono">
            {(analytics.overallAvgConfidence * 100).toFixed(1)}%
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Best Performing</p>
          <p className="text-lg font-bold text-accent truncate">
            {analytics.bestPerformingAccent?.accent || 'N/A'}
          </p>
          {analytics.bestPerformingAccent && (
            <p className="text-sm font-mono text-muted-foreground">
              {(analytics.bestPerformingAccent.avgConfidence * 100).toFixed(1)}%
            </p>
          )}
        </Card>

        <Card className="p-6 space-y-2">
          <p className="text-sm text-muted-foreground">Needs Improvement</p>
          <p className="text-lg font-bold text-warning truncate">
            {analytics.worstPerformingAccent?.accent || 'N/A'}
          </p>
          {analytics.worstPerformingAccent && (
            <p className="text-sm font-mono text-muted-foreground">
              {(analytics.worstPerformingAccent.avgConfidence * 100).toFixed(1)}%
            </p>
          )}
        </Card>
      </div>

      {analytics.bestPerformingAccent && analytics.worstPerformingAccent && 
       analytics.bestPerformingAccent.accent !== analytics.worstPerformingAccent.accent && (
        <Alert className="bg-card border-border">
          <TrendUp size={18} weight="fill" className="text-accent" />
          <AlertDescription className="text-sm">
            <strong>{analytics.bestPerformingAccent.accent}</strong> shows the highest recognition accuracy at{' '}
            <strong>{(analytics.bestPerformingAccent.avgConfidence * 100).toFixed(1)}%</strong>.{' '}
            Consider additional training data for <strong>{analytics.worstPerformingAccent.accent}</strong> to improve its{' '}
            {(analytics.worstPerformingAccent.avgConfidence * 100).toFixed(1)}% confidence rate.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">Accent-Specific Performance</h3>
          <p className="text-sm text-muted-foreground">Recognition quality breakdown by regional accent</p>
        </div>

        <div className="space-y-6">
          {analytics.accentPerformance.map((performance) => {
            const accentProfile = ACCENT_PROFILES.find(
              a => a.name.toLowerCase().includes(performance.accent.toLowerCase()) ||
                   performance.accent.toLowerCase().includes(a.name.toLowerCase())
            )
            
            return (
              <Card key={performance.accent} className="p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="text-lg font-semibold">{performance.accent}</h4>
                      {performance.avgConfidence >= 0.85 ? (
                        <CheckCircle size={20} weight="fill" className="text-accent" />
                      ) : performance.avgConfidence >= 0.70 ? (
                        <Target size={20} weight="fill" className="text-warning" />
                      ) : (
                        <WarningCircle size={20} weight="fill" className="text-destructive" />
                      )}
                    </div>
                    {accentProfile && (
                      <p className="text-xs text-muted-foreground">{accentProfile.region}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold font-mono">
                      {(performance.avgConfidence * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">{performance.totalCommands} communications</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Success Rate</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold font-mono">{performance.successRate.toFixed(0)}%</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Audio Quality</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold font-mono">{(performance.avgAudioQuality * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">VHF Communications</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold font-mono">{performance.vhfCount}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">HF Communications</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold font-mono">{performance.hfCount}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <p className="text-sm font-medium">Channel Performance Comparison</p>
                  
                  {performance.vhfCount > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs">VHF</Badge>
                          <span className="text-sm text-muted-foreground">
                            {performance.vhfCount} comm{performance.vhfCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-semibold">
                          {(performance.vhfAvgConfidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={performance.vhfAvgConfidence * 100} className="h-2" />
                    </div>
                  )}

                  {performance.hfCount > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs">HF</Badge>
                          <span className="text-sm text-muted-foreground">
                            {performance.hfCount} comm{performance.hfCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-semibold">
                          {(performance.hfAvgConfidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={performance.hfAvgConfidence * 100} className="h-2" />
                    </div>
                  )}
                </div>

                <Separator />

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-accent" />
                      <span className="text-xs text-muted-foreground">High Confidence</span>
                    </div>
                    <p className="text-xl font-bold font-mono">{performance.confidenceDistribution.high}</p>
                    <p className="text-xs text-muted-foreground">≥85%</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-warning" />
                      <span className="text-xs text-muted-foreground">Medium Confidence</span>
                    </div>
                    <p className="text-xl font-bold font-mono">{performance.confidenceDistribution.medium}</p>
                    <p className="text-xs text-muted-foreground">70-84%</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-destructive" />
                      <span className="text-xs text-muted-foreground">Low Confidence</span>
                    </div>
                    <p className="text-xl font-bold font-mono">{performance.confidenceDistribution.low}</p>
                    <p className="text-xs text-muted-foreground">&lt;70%</p>
                  </div>
                </div>

                {accentProfile && (
                  <>
                    <Separator />
                    <div className="space-y-3 p-4 bg-muted/20 rounded-lg">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">Model Optimizations</p>
                        <div className="flex flex-wrap gap-2">
                          {accentProfile.modelOptimizations.slice(0, 3).map((opt, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {opt}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">Common Challenges</p>
                        <div className="flex flex-wrap gap-2">
                          {accentProfile.commonChallenges.slice(0, 3).map((challenge, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {challenge}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {performance.flaggedCount > 0 && (
                  <Alert className="border-warning bg-warning/10">
                    <WarningCircle size={18} weight="fill" className="text-warning" />
                    <AlertDescription className="text-xs">
                      <strong>{performance.flaggedCount}</strong> communication{performance.flaggedCount !== 1 ? 's' : ''} flagged for review.
                      Consider additional training data or model tuning for this accent profile.
                    </AlertDescription>
                  </Alert>
                )}

                {Object.keys(performance.commandTypes).length > 0 && (
                  <>
                    <Separator />
                    <div className="space-y-3">
                      <p className="text-sm font-medium">Command Type Distribution</p>
                      <div className="space-y-2">
                        {Object.entries(performance.commandTypes)
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 5)
                          .map(([type, count]) => (
                            <div key={type} className="flex items-center justify-between">
                              <span className="text-xs">{type.replace(/_/g, ' ')}</span>
                              <div className="flex items-center gap-3">
                                <div className="w-24 bg-muted rounded-full h-1.5">
                                  <div 
                                    className="bg-primary h-full rounded-full transition-all duration-500"
                                    style={{ 
                                      width: `${(count / Object.values(performance.commandTypes).reduce((a, b) => a + b, 0)) * 100}%` 
                                    }}
                                  />
                                </div>
                                <span className="font-mono text-xs w-6 text-right">{count}</span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </>
                )}
              </Card>
            )
          })}
        </div>
      </div>

      <Card className="p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">Cross-Channel Accent Performance Matrix</h3>
          <p className="text-sm text-muted-foreground">Comparative analysis of accent recognition across VHF and HF channels</p>
        </div>

        <Separator />

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Accent</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Channel</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Count</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Confidence</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Audio Quality</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Success Rate</th>
              </tr>
            </thead>
            <tbody>
              {analytics.channelAccentPerformance
                .sort((a, b) => b.avgConfidence - a.avgConfidence)
                .map((perf, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-medium">{perf.accent}</td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant="outline" className="font-mono text-xs">
                        {perf.channel}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center font-mono">{perf.count}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="font-mono font-medium">
                          {(perf.avgConfidence * 100).toFixed(1)}%
                        </span>
                        {perf.avgConfidence >= 0.85 ? (
                          <CheckCircle size={14} weight="fill" className="text-accent" />
                        ) : perf.avgConfidence >= 0.70 ? (
                          <Target size={14} weight="fill" className="text-warning" />
                        ) : (
                          <WarningCircle size={14} weight="fill" className="text-destructive" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-mono">
                      {(perf.avgAudioQuality * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-center font-mono">
                      {perf.successRate.toFixed(0)}%
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
