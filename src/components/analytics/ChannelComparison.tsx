import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProcessedCommand } from '@/App'
import { useMemo, useState } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, Area } from 'recharts'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowsLeftRight, TrendUp, TrendDown } from '@phosphor-icons/react'
import { format } from 'date-fns'

interface ChannelComparisonProps {
  commandHistory: ProcessedCommand[]
}

interface TimeSeriesDataPoint {
  timestamp: string
  date: number
  vhfConfidence: number
  hfConfidence: number
  vhfCount: number
  hfCount: number
}

interface ChannelStats {
  avgConfidence: number
  count: number
  avgAudioQuality: number
  flaggedCount: number
  highConfidenceCount: number
  mediumConfidenceCount: number
  lowConfidenceCount: number
}

const TIME_WINDOWS = {
  '1h': { label: 'Last Hour', minutes: 60 },
  '6h': { label: 'Last 6 Hours', minutes: 360 },
  '24h': { label: 'Last 24 Hours', minutes: 1440 },
  '7d': { label: 'Last 7 Days', minutes: 10080 },
  'all': { label: 'All Time', minutes: Infinity }
}

const GROUPING_INTERVALS = {
  '1h': 5,
  '6h': 30,
  '24h': 60,
  '7d': 360,
  'all': 1440
}

export default function ChannelComparison({ commandHistory }: ChannelComparisonProps) {
  const [timeWindow, setTimeWindow] = useState<keyof typeof TIME_WINDOWS>('24h')
  const [comparisonView, setComparisonView] = useState<'confidence' | 'volume' | 'quality' | 'combined'>('confidence')

  const { timeSeriesData, vhfStats, hfStats, filteredHistory } = useMemo(() => {
    if (commandHistory.length === 0) {
      return {
        timeSeriesData: [],
        vhfStats: null,
        hfStats: null,
        filteredHistory: []
      }
    }

    const now = Date.now()
    const windowMinutes = TIME_WINDOWS[timeWindow].minutes
    const windowMs = windowMinutes * 60 * 1000
    const cutoffTime = now - windowMs

    const filtered = commandHistory.filter(cmd => cmd.timestamp >= cutoffTime)
    
    if (filtered.length === 0) {
      return {
        timeSeriesData: [],
        vhfStats: null,
        hfStats: null,
        filteredHistory: []
      }
    }

    const groupingInterval = GROUPING_INTERVALS[timeWindow] * 60 * 1000

    const timeGroups = new Map<number, { 
      vhf: { confidenceSum: number; count: number; audioQualitySum: number },
      hf: { confidenceSum: number; count: number; audioQualitySum: number }
    }>()
    
    filtered.forEach(cmd => {
      const groupKey = Math.floor(cmd.timestamp / groupingInterval) * groupingInterval
      
      if (!timeGroups.has(groupKey)) {
        timeGroups.set(groupKey, {
          vhf: { confidenceSum: 0, count: 0, audioQualitySum: 0 },
          hf: { confidenceSum: 0, count: 0, audioQualitySum: 0 }
        })
      }
      
      const group = timeGroups.get(groupKey)!
      const channelData = cmd.channelType === 'VHF' ? group.vhf : group.hf
      channelData.confidenceSum += cmd.confidence
      channelData.audioQualitySum += cmd.audioQuality
      channelData.count += 1
    })

    const sortedTimeKeys = Array.from(timeGroups.keys()).sort((a, b) => a - b)
    
    const timeSeriesData: TimeSeriesDataPoint[] = sortedTimeKeys.map(timeKey => {
      const group = timeGroups.get(timeKey)!
      return {
        timestamp: format(new Date(timeKey), timeWindow === '1h' || timeWindow === '6h' ? 'HH:mm' : 'MM/dd HH:mm'),
        date: timeKey,
        vhfConfidence: group.vhf.count > 0 ? (group.vhf.confidenceSum / group.vhf.count) * 100 : 0,
        hfConfidence: group.hf.count > 0 ? (group.hf.confidenceSum / group.hf.count) * 100 : 0,
        vhfCount: group.vhf.count,
        hfCount: group.hf.count
      }
    })

    const calculateStats = (commands: ProcessedCommand[]): ChannelStats => {
      if (commands.length === 0) {
        return {
          avgConfidence: 0,
          count: 0,
          avgAudioQuality: 0,
          flaggedCount: 0,
          highConfidenceCount: 0,
          mediumConfidenceCount: 0,
          lowConfidenceCount: 0
        }
      }

      return {
        avgConfidence: commands.reduce((sum, cmd) => sum + cmd.confidence, 0) / commands.length,
        count: commands.length,
        avgAudioQuality: commands.reduce((sum, cmd) => sum + cmd.audioQuality, 0) / commands.length,
        flaggedCount: commands.filter(cmd => cmd.flagged).length,
        highConfidenceCount: commands.filter(cmd => cmd.confidence >= 0.85).length,
        mediumConfidenceCount: commands.filter(cmd => cmd.confidence >= 0.70 && cmd.confidence < 0.85).length,
        lowConfidenceCount: commands.filter(cmd => cmd.confidence < 0.70).length
      }
    }

    const vhfCommands = filtered.filter(cmd => cmd.channelType === 'VHF')
    const hfCommands = filtered.filter(cmd => cmd.channelType === 'HF')

    return {
      timeSeriesData,
      vhfStats: calculateStats(vhfCommands),
      hfStats: calculateStats(hfCommands),
      filteredHistory: filtered
    }
  }, [commandHistory, timeWindow])

  if (commandHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <ArrowsLeftRight size={48} weight="duotone" className="text-muted-foreground mx-auto" />
          <p className="text-lg font-semibold text-muted-foreground">No Comparison Data Available</p>
          <p className="text-sm text-muted-foreground">Process ATC communications on both VHF and HF channels to view comparative analysis</p>
        </div>
      </Card>
    )
  }

  if (filteredHistory.length === 0 || !vhfStats || !hfStats) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <p className="text-lg font-semibold text-muted-foreground">No Data in Selected Time Window</p>
          <p className="text-sm text-muted-foreground">Try selecting a different time range</p>
        </div>
      </Card>
    )
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-muted-foreground">{entry.name}</span>
              </div>
              <span className="font-mono font-semibold">
                {entry.name.includes('Count') ? entry.value : `${entry.value.toFixed(1)}%`}
              </span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  const confidenceDelta = vhfStats.avgConfidence - hfStats.avgConfidence
  const volumeDelta = vhfStats.count - hfStats.count

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold mb-1">Channel Performance Comparison</h3>
          <p className="text-sm text-muted-foreground">VHF vs HF communication channel analysis</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <Select value={timeWindow} onValueChange={(value) => setTimeWindow(value as keyof typeof TIME_WINDOWS)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(TIME_WINDOWS).map(([key, { label }]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={comparisonView} onValueChange={(value) => setComparisonView(value as typeof comparisonView)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="confidence">Confidence</SelectItem>
              <SelectItem value="volume">Volume</SelectItem>
              <SelectItem value="quality">Audio Quality</SelectItem>
              <SelectItem value="combined">Combined View</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="outline" className="font-mono mb-2">VHF</Badge>
              <h4 className="text-lg font-semibold">Very High Frequency</h4>
              <p className="text-xs text-muted-foreground">Higher quality, stable signal</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold font-mono">{(vhfStats.avgConfidence * 100).toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground">Avg Confidence</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Communications</span>
              <span className="font-mono font-semibold">{vhfStats.count}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Audio Quality</span>
              <span className="font-mono font-semibold">{(vhfStats.avgAudioQuality * 100).toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Flagged</span>
              <span className="font-mono font-semibold">{vhfStats.flaggedCount}</span>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-accent" />
                <span>High (≥85%)</span>
              </div>
              <span className="font-mono">{vhfStats.highConfidenceCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-warning" />
                <span>Medium (70-84%)</span>
              </div>
              <span className="font-mono">{vhfStats.mediumConfidenceCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-destructive" />
                <span>Low (&lt;70%)</span>
              </div>
              <span className="font-mono">{vhfStats.lowConfidenceCount}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="outline" className="font-mono mb-2">HF</Badge>
              <h4 className="text-lg font-semibold">High Frequency</h4>
              <p className="text-xs text-muted-foreground">Lower quality, degraded signal</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold font-mono">{(hfStats.avgConfidence * 100).toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground">Avg Confidence</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Communications</span>
              <span className="font-mono font-semibold">{hfStats.count}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Audio Quality</span>
              <span className="font-mono font-semibold">{(hfStats.avgAudioQuality * 100).toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Flagged</span>
              <span className="font-mono font-semibold">{hfStats.flaggedCount}</span>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-accent" />
                <span>High (≥85%)</span>
              </div>
              <span className="font-mono">{hfStats.highConfidenceCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-warning" />
                <span>Medium (70-84%)</span>
              </div>
              <span className="font-mono">{hfStats.mediumConfidenceCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-destructive" />
                <span>Low (&lt;70%)</span>
              </div>
              <span className="font-mono">{hfStats.lowConfidenceCount}</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <div>
            <h4 className="font-semibold mb-1">Performance Delta</h4>
            <p className="text-xs text-muted-foreground">Comparative analysis metrics</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Confidence Difference</span>
              <div className="flex items-center gap-2">
                {confidenceDelta > 0 ? (
                  <TrendUp size={16} weight="fill" className="text-accent" />
                ) : confidenceDelta < 0 ? (
                  <TrendDown size={16} weight="fill" className="text-destructive" />
                ) : null}
                <Badge 
                  variant={confidenceDelta > 0 ? 'default' : confidenceDelta < 0 ? 'destructive' : 'secondary'}
                  className="font-mono"
                >
                  {confidenceDelta > 0 ? '+' : ''}{(confidenceDelta * 100).toFixed(1)}%
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Volume Difference</span>
              <Badge variant="outline" className="font-mono">
                {volumeDelta > 0 ? '+' : ''}{volumeDelta}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">VHF Success Rate</span>
              <span className="font-mono font-semibold">
                {vhfStats.count > 0 ? ((vhfStats.count - vhfStats.flaggedCount) / vhfStats.count * 100).toFixed(1) : 0}%
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">HF Success Rate</span>
              <span className="font-mono font-semibold">
                {hfStats.count > 0 ? ((hfStats.count - hfStats.flaggedCount) / hfStats.count * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div>
            <h4 className="font-semibold mb-1">Key Insights</h4>
            <p className="text-xs text-muted-foreground">Operational observations</p>
          </div>

          <div className="space-y-3 text-sm">
            {confidenceDelta > 0.05 && (
              <div className="flex gap-2">
                <div className="w-1 h-auto bg-accent rounded-full" />
                <p className="text-muted-foreground">
                  VHF shows {((confidenceDelta) * 100).toFixed(0)}% higher confidence than HF, as expected due to superior signal quality
                </p>
              </div>
            )}
            
            {vhfStats.count > hfStats.count * 2 && (
              <div className="flex gap-2">
                <div className="w-1 h-auto bg-accent rounded-full" />
                <p className="text-muted-foreground">
                  VHF is the dominant channel with {((vhfStats.count / (vhfStats.count + hfStats.count)) * 100).toFixed(0)}% of communications
                </p>
              </div>
            )}

            {hfStats.avgConfidence >= 0.70 && (
              <div className="flex gap-2">
                <div className="w-1 h-auto bg-accent rounded-full" />
                <p className="text-muted-foreground">
                  HF performance meets 70% benchmark despite challenging signal conditions
                </p>
              </div>
            )}

            {hfStats.flaggedCount > vhfStats.flaggedCount && hfStats.count > 0 && (
              <div className="flex gap-2">
                <div className="w-1 h-auto bg-warning rounded-full" />
                <p className="text-muted-foreground">
                  HF channels require more manual review due to degraded audio quality
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {comparisonView === 'confidence' && (
        <Card className="p-6 space-y-4">
          <div>
            <h4 className="font-semibold mb-1">Confidence Trends Comparison</h4>
            <p className="text-xs text-muted-foreground">Recognition confidence over time by channel type</p>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.10 240 / 0.3)" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="oklch(0.65 0.05 240)"
                  style={{ fontSize: '12px', fontFamily: 'Space Grotesk' }}
                />
                <YAxis 
                  domain={[0, 100]}
                  stroke="oklch(0.65 0.05 240)"
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  label={{ value: 'Confidence (%)', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.05 240)' } }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }} />
                <Line
                  type="monotone"
                  dataKey="vhfConfidence"
                  name="VHF Confidence"
                  stroke="oklch(0.75 0.20 140)"
                  strokeWidth={3}
                  dot={{ fill: 'oklch(0.75 0.20 140)', r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="hfConfidence"
                  name="HF Confidence"
                  stroke="oklch(0.70 0.20 50)"
                  strokeWidth={3}
                  dot={{ fill: 'oklch(0.70 0.20 50)', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {comparisonView === 'volume' && (
        <Card className="p-6 space-y-4">
          <div>
            <h4 className="font-semibold mb-1">Communication Volume Comparison</h4>
            <p className="text-xs text-muted-foreground">Number of communications processed over time by channel</p>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeSeriesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.10 240 / 0.3)" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="oklch(0.65 0.05 240)"
                  style={{ fontSize: '12px', fontFamily: 'Space Grotesk' }}
                />
                <YAxis 
                  stroke="oklch(0.65 0.05 240)"
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  label={{ value: 'Count', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.05 240)' } }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }} />
                <Bar dataKey="vhfCount" name="VHF Count" fill="oklch(0.75 0.20 140)" />
                <Bar dataKey="hfCount" name="HF Count" fill="oklch(0.70 0.20 50)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {comparisonView === 'combined' && (
        <Card className="p-6 space-y-4">
          <div>
            <h4 className="font-semibold mb-1">Combined Performance View</h4>
            <p className="text-xs text-muted-foreground">Confidence and volume metrics displayed together</p>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={timeSeriesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.10 240 / 0.3)" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="oklch(0.65 0.05 240)"
                  style={{ fontSize: '12px', fontFamily: 'Space Grotesk' }}
                />
                <YAxis 
                  yAxisId="left"
                  domain={[0, 100]}
                  stroke="oklch(0.65 0.05 240)"
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  label={{ value: 'Confidence (%)', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.05 240)' } }}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="oklch(0.65 0.05 240)"
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  label={{ value: 'Count', angle: 90, position: 'insideRight', style: { fill: 'oklch(0.65 0.05 240)' } }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }} />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="vhfCount"
                  name="VHF Count"
                  fill="oklch(0.75 0.20 140 / 0.2)"
                  stroke="oklch(0.75 0.20 140)"
                  strokeWidth={1}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="hfCount"
                  name="HF Count"
                  fill="oklch(0.70 0.20 50 / 0.2)"
                  stroke="oklch(0.70 0.20 50)"
                  strokeWidth={1}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="vhfConfidence"
                  name="VHF Confidence"
                  stroke="oklch(0.75 0.20 140)"
                  strokeWidth={3}
                  dot={{ fill: 'oklch(0.75 0.20 140)', r: 3 }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="hfConfidence"
                  name="HF Confidence"
                  stroke="oklch(0.70 0.20 50)"
                  strokeWidth={3}
                  dot={{ fill: 'oklch(0.70 0.20 50)', r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  )
}
