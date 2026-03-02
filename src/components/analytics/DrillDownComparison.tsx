import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProcessedCommand } from '@/App'
import { useMemo, useState } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, Scatter, ScatterChart, ZAxis } from 'recharts'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Funnel, X, ArrowsLeftRight, CheckCircle, WarningCircle, Target, DownloadSimple, FileCsv, FilePdf } from '@phosphor-icons/react'
import { format, startOfDay, startOfHour, startOfWeek } from 'date-fns'
import { exportToCSV, exportToPDF } from '@/lib/export-utils'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface DrillDownComparisonProps {
  commandHistory: ProcessedCommand[]
}

interface FilterState {
  accents: string[]
  timeWindow: string
  groupBy: 'hour' | 'day' | 'week'
  confidenceThreshold: number | null
}

interface ComparisonDataPoint {
  timestamp: string
  date: number
  vhfConfidence: number
  hfConfidence: number
  vhfCount: number
  hfCount: number
  vhfAudioQuality: number
  hfAudioQuality: number
  vhfFlagged: number
  hfFlagged: number
}

interface DetailedStats {
  channel: 'VHF' | 'HF'
  accent: string
  count: number
  avgConfidence: number
  avgAudioQuality: number
  flaggedCount: number
  successRate: number
  confidenceDistribution: {
    high: number
    medium: number
    low: number
  }
  commandTypes: Record<string, number>
}

const TIME_WINDOWS = {
  '1h': { label: 'Last Hour', ms: 60 * 60 * 1000 },
  '6h': { label: 'Last 6 Hours', ms: 6 * 60 * 60 * 1000 },
  '24h': { label: 'Last 24 Hours', ms: 24 * 60 * 60 * 1000 },
  '7d': { label: 'Last 7 Days', ms: 7 * 24 * 60 * 60 * 1000 },
  '30d': { label: 'Last 30 Days', ms: 30 * 24 * 60 * 60 * 1000 },
  'all': { label: 'All Time', ms: Infinity }
}

export default function DrillDownComparison({ commandHistory }: DrillDownComparisonProps) {
  const [filters, setFilters] = useState<FilterState>({
    accents: [],
    timeWindow: '24h',
    groupBy: 'hour',
    confidenceThreshold: null
  })

  const [comparisonView, setComparisonView] = useState<'confidence' | 'volume' | 'quality' | 'combined' | 'scatter'>('confidence')

  const availableAccents = useMemo(() => {
    return Array.from(new Set(commandHistory.map(cmd => cmd.accent))).sort()
  }, [commandHistory])

  const { filteredData, timeSeriesData, detailedStats, insights } = useMemo(() => {
    if (commandHistory.length === 0) {
      return {
        filteredData: [],
        timeSeriesData: [],
        detailedStats: [],
        insights: []
      }
    }

    const now = Date.now()
    const cutoffTime = now - TIME_WINDOWS[filters.timeWindow as keyof typeof TIME_WINDOWS].ms

    let filtered = commandHistory.filter(cmd => cmd.timestamp >= cutoffTime)

    if (filters.accents.length > 0) {
      filtered = filtered.filter(cmd => filters.accents.includes(cmd.accent))
    }

    if (filters.confidenceThreshold !== null) {
      filtered = filtered.filter(cmd => cmd.confidence >= filters.confidenceThreshold! / 100)
    }

    if (filtered.length === 0) {
      return {
        filteredData: [],
        timeSeriesData: [],
        detailedStats: [],
        insights: []
      }
    }

    const getGroupKey = (timestamp: number): number => {
      const date = new Date(timestamp)
      switch (filters.groupBy) {
        case 'hour':
          return startOfHour(date).getTime()
        case 'day':
          return startOfDay(date).getTime()
        case 'week':
          return startOfWeek(date).getTime()
        default:
          return startOfHour(date).getTime()
      }
    }

    const timeGroups = new Map<number, {
      vhf: { confidenceSum: number; count: number; audioQualitySum: number; flagged: number },
      hf: { confidenceSum: number; count: number; audioQualitySum: number; flagged: number }
    }>()

    filtered.forEach(cmd => {
      const groupKey = getGroupKey(cmd.timestamp)

      if (!timeGroups.has(groupKey)) {
        timeGroups.set(groupKey, {
          vhf: { confidenceSum: 0, count: 0, audioQualitySum: 0, flagged: 0 },
          hf: { confidenceSum: 0, count: 0, audioQualitySum: 0, flagged: 0 }
        })
      }

      const group = timeGroups.get(groupKey)!
      const channelData = cmd.channelType === 'VHF' ? group.vhf : group.hf
      channelData.confidenceSum += cmd.confidence
      channelData.audioQualitySum += cmd.audioQuality
      channelData.count += 1
      if (cmd.flagged) channelData.flagged += 1
    })

    const sortedTimeKeys = Array.from(timeGroups.keys()).sort((a, b) => a - b)

    const formatTimestamp = (timestamp: number) => {
      switch (filters.groupBy) {
        case 'hour':
          return format(new Date(timestamp), 'MM/dd HH:mm')
        case 'day':
          return format(new Date(timestamp), 'MM/dd')
        case 'week':
          return format(new Date(timestamp), 'MM/dd')
        default:
          return format(new Date(timestamp), 'MM/dd HH:mm')
      }
    }

    const timeSeriesData: ComparisonDataPoint[] = sortedTimeKeys.map(timeKey => {
      const group = timeGroups.get(timeKey)!
      return {
        timestamp: formatTimestamp(timeKey),
        date: timeKey,
        vhfConfidence: group.vhf.count > 0 ? (group.vhf.confidenceSum / group.vhf.count) * 100 : 0,
        hfConfidence: group.hf.count > 0 ? (group.hf.confidenceSum / group.hf.count) * 100 : 0,
        vhfCount: group.vhf.count,
        hfCount: group.hf.count,
        vhfAudioQuality: group.vhf.count > 0 ? (group.vhf.audioQualitySum / group.vhf.count) * 100 : 0,
        hfAudioQuality: group.hf.count > 0 ? (group.hf.audioQualitySum / group.hf.count) * 100 : 0,
        vhfFlagged: group.vhf.flagged,
        hfFlagged: group.hf.flagged
      }
    })

    const accentChannelMap = new Map<string, ProcessedCommand[]>()
    filtered.forEach(cmd => {
      const key = `${cmd.accent}-${cmd.channelType}`
      const existing = accentChannelMap.get(key) || []
      accentChannelMap.set(key, [...existing, cmd])
    })

    const detailedStats: DetailedStats[] = Array.from(accentChannelMap.entries()).map(([key, commands]) => {
      const [accent, channel] = key.split('-')
      const count = commands.length
      const avgConfidence = commands.reduce((sum, cmd) => sum + cmd.confidence, 0) / count
      const avgAudioQuality = commands.reduce((sum, cmd) => sum + cmd.audioQuality, 0) / count
      const flaggedCount = commands.filter(cmd => cmd.flagged).length
      const successRate = ((count - flaggedCount) / count) * 100

      const confidenceDistribution = {
        high: commands.filter(cmd => cmd.confidence >= 0.85).length,
        medium: commands.filter(cmd => cmd.confidence >= 0.70 && cmd.confidence < 0.85).length,
        low: commands.filter(cmd => cmd.confidence < 0.70).length
      }

      const commandTypes: Record<string, number> = {}
      commands.forEach(cmd => {
        cmd.commands.forEach(command => {
          commandTypes[command.type] = (commandTypes[command.type] || 0) + 1
        })
      })

      return {
        channel: channel as 'VHF' | 'HF',
        accent,
        count,
        avgConfidence,
        avgAudioQuality,
        flaggedCount,
        successRate,
        confidenceDistribution,
        commandTypes
      }
    }).sort((a, b) => b.avgConfidence - a.avgConfidence)

    const insights: string[] = []
    
    const vhfCommands = filtered.filter(cmd => cmd.channelType === 'VHF')
    const hfCommands = filtered.filter(cmd => cmd.channelType === 'HF')
    
    if (vhfCommands.length > 0 && hfCommands.length > 0) {
      const vhfAvg = vhfCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / vhfCommands.length
      const hfAvg = hfCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / hfCommands.length
      const delta = ((vhfAvg - hfAvg) * 100).toFixed(1)
      
      if (Math.abs(vhfAvg - hfAvg) > 0.05) {
        insights.push(`VHF shows ${delta}% ${vhfAvg > hfAvg ? 'higher' : 'lower'} confidence than HF for selected filters`)
      }
    }

    if (filters.accents.length > 0) {
      const bestAccentStats = detailedStats[0]
      if (bestAccentStats) {
        insights.push(`${bestAccentStats.accent} on ${bestAccentStats.channel} achieves highest confidence at ${(bestAccentStats.avgConfidence * 100).toFixed(1)}%`)
      }
    }

    if (timeSeriesData.length >= 2) {
      const recentData = timeSeriesData.slice(-3)
      const vhfTrend = recentData.every((dp, i) => i === 0 || dp.vhfConfidence >= recentData[i - 1].vhfConfidence)
      const hfTrend = recentData.every((dp, i) => i === 0 || dp.hfConfidence >= recentData[i - 1].hfConfidence)
      
      if (vhfTrend && vhfCommands.length > 0) {
        insights.push('VHF confidence showing improving trend in recent period')
      }
      if (hfTrend && hfCommands.length > 0) {
        insights.push('HF confidence showing improving trend despite degraded conditions')
      }
    }

    return {
      filteredData: filtered,
      timeSeriesData,
      detailedStats,
      insights
    }
  }, [commandHistory, filters])

  const toggleAccent = (accent: string) => {
    setFilters(prev => ({
      ...prev,
      accents: prev.accents.includes(accent)
        ? prev.accents.filter(a => a !== accent)
        : [...prev.accents, accent]
    }))
  }

  const clearFilters = () => {
    setFilters({
      accents: [],
      timeWindow: '24h',
      groupBy: 'hour',
      confidenceThreshold: null
    })
  }

  const hasActiveFilters = filters.accents.length > 0 || filters.confidenceThreshold !== null

  const handleExportCSV = () => {
    try {
      exportToCSV({
        filteredData,
        detailedStats,
        insights,
        filters: {
          accents: filters.accents,
          timeWindow: filters.timeWindow,
          groupBy: filters.groupBy,
          confidenceThreshold: filters.confidenceThreshold
        }
      })
      toast.success('CSV report exported successfully', {
        description: 'Your drill-down analysis has been saved'
      })
    } catch (error) {
      toast.error('Failed to export CSV', {
        description: 'Please try again'
      })
    }
  }

  const handleExportPDF = () => {
    try {
      exportToPDF(
        {
          filteredData,
          detailedStats,
          insights,
          filters: {
            accents: filters.accents,
            timeWindow: filters.timeWindow,
            groupBy: filters.groupBy,
            confidenceThreshold: filters.confidenceThreshold
          }
        },
        timeSeriesData
      )
      toast.success('PDF report generated', {
        description: 'Opening print dialog for your drill-down analysis'
      })
    } catch (error) {
      toast.error('Failed to generate PDF', {
        description: 'Please try again'
      })
    }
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
                {typeof entry.value === 'number' ? 
                  (entry.name.includes('Count') || entry.name.includes('Flagged') ? 
                    entry.value : 
                    `${entry.value.toFixed(1)}%`) : 
                  entry.value}
              </span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  if (commandHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <Funnel size={48} weight="duotone" className="text-muted-foreground mx-auto" />
          <p className="text-lg font-semibold text-muted-foreground">No Data Available</p>
          <p className="text-sm text-muted-foreground">Process ATC communications to enable drill-down analysis</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Funnel size={24} weight="fill" className="text-accent" />
            <div>
              <h3 className="text-lg font-semibold">Drill-Down Filters</h3>
              <p className="text-xs text-muted-foreground">Compare VHF vs HF by accent and time period</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {filteredData.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="default" className="gap-2">
                    <DownloadSimple size={18} weight="fill" />
                    Export Report
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Export Format</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleExportCSV} className="gap-2">
                    <FileCsv size={18} weight="fill" />
                    Export as CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportPDF} className="gap-2">
                    <FilePdf size={18} weight="fill" />
                    Export as PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters} className="gap-2">
                <X size={14} />
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        <Separator />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Time Window</label>
            <Select 
              value={filters.timeWindow} 
              onValueChange={(value) => setFilters(prev => ({ ...prev, timeWindow: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TIME_WINDOWS).map(([key, { label }]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Group By</label>
            <Select 
              value={filters.groupBy} 
              onValueChange={(value) => setFilters(prev => ({ ...prev, groupBy: value as 'hour' | 'day' | 'week' }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hour">Hourly</SelectItem>
                <SelectItem value="day">Daily</SelectItem>
                <SelectItem value="week">Weekly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Min Confidence</label>
            <Select 
              value={filters.confidenceThreshold?.toString() || 'none'} 
              onValueChange={(value) => setFilters(prev => ({ 
                ...prev, 
                confidenceThreshold: value === 'none' ? null : parseInt(value) 
              }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Minimum</SelectItem>
                <SelectItem value="70">≥70%</SelectItem>
                <SelectItem value="75">≥75%</SelectItem>
                <SelectItem value="80">≥80%</SelectItem>
                <SelectItem value="85">≥85%</SelectItem>
                <SelectItem value="90">≥90%</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Visualization</label>
            <Select 
              value={comparisonView} 
              onValueChange={(value) => setComparisonView(value as typeof comparisonView)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="confidence">Confidence</SelectItem>
                <SelectItem value="volume">Volume</SelectItem>
                <SelectItem value="quality">Audio Quality</SelectItem>
                <SelectItem value="combined">Combined</SelectItem>
                <SelectItem value="scatter">Scatter Plot</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Filter by Accent</label>
          <div className="flex flex-wrap gap-2">
            {availableAccents.map(accent => (
              <Button
                key={accent}
                variant={filters.accents.includes(accent) ? 'default' : 'outline'}
                size="sm"
                onClick={() => toggleAccent(accent)}
                className="text-xs"
              >
                {accent}
                {filters.accents.includes(accent) && <X size={12} className="ml-1" />}
              </Button>
            ))}
          </div>
        </div>

        {hasActiveFilters && (
          <Alert className="bg-accent/10 border-accent">
            <Funnel size={18} weight="fill" className="text-accent" />
            <AlertDescription className="text-sm">
              <strong>{filteredData.length}</strong> communication{filteredData.length !== 1 ? 's' : ''} match your filters
              {filters.accents.length > 0 && ` (${filters.accents.join(', ')})`}
              {filters.confidenceThreshold && ` with ≥${filters.confidenceThreshold}% confidence`}
            </AlertDescription>
          </Alert>
        )}
      </Card>

      {filteredData.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="space-y-3">
            <p className="text-lg font-semibold text-muted-foreground">No Data Matches Filters</p>
            <p className="text-sm text-muted-foreground">Adjust your filter criteria to view comparative analysis</p>
          </div>
        </Card>
      ) : (
        <>
          {insights.length > 0 && (
            <Alert className="bg-card border-border">
              <ArrowsLeftRight size={18} weight="fill" className="text-accent" />
              <AlertDescription className="space-y-1">
                {insights.map((insight, idx) => (
                  <p key={idx} className="text-sm">{insight}</p>
                ))}
              </AlertDescription>
            </Alert>
          )}

          {comparisonView === 'confidence' && timeSeriesData.length > 0 && (
            <Card className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold mb-1">Confidence Comparison Over Time</h4>
                <p className="text-xs text-muted-foreground">VHF vs HF recognition confidence for filtered data</p>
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

          {comparisonView === 'volume' && timeSeriesData.length > 0 && (
            <Card className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold mb-1">Volume Comparison Over Time</h4>
                <p className="text-xs text-muted-foreground">Communication volume distribution for filtered data</p>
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

          {comparisonView === 'quality' && timeSeriesData.length > 0 && (
            <Card className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold mb-1">Audio Quality Comparison Over Time</h4>
                <p className="text-xs text-muted-foreground">Signal quality metrics for filtered data</p>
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
                      label={{ value: 'Audio Quality (%)', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.05 240)' } }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }} />
                    <Line
                      type="monotone"
                      dataKey="vhfAudioQuality"
                      name="VHF Audio Quality"
                      stroke="oklch(0.75 0.20 140)"
                      strokeWidth={3}
                      dot={{ fill: 'oklch(0.75 0.20 140)', r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="hfAudioQuality"
                      name="HF Audio Quality"
                      stroke="oklch(0.70 0.20 50)"
                      strokeWidth={3}
                      dot={{ fill: 'oklch(0.70 0.20 50)', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {comparisonView === 'combined' && timeSeriesData.length > 0 && (
            <Card className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold mb-1">Combined Metrics View</h4>
                <p className="text-xs text-muted-foreground">Confidence, volume, and quality together</p>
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
                    <Bar yAxisId="right" dataKey="vhfCount" name="VHF Count" fill="oklch(0.75 0.20 140 / 0.3)" />
                    <Bar yAxisId="right" dataKey="hfCount" name="HF Count" fill="oklch(0.70 0.20 50 / 0.3)" />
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

          {comparisonView === 'scatter' && timeSeriesData.length > 0 && (
            <Card className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold mb-1">Confidence vs Audio Quality Scatter</h4>
                <p className="text-xs text-muted-foreground">Relationship between audio quality and recognition confidence</p>
              </div>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.10 240 / 0.3)" />
                    <XAxis 
                      type="number"
                      dataKey="vhfAudioQuality"
                      name="Audio Quality"
                      domain={[0, 100]}
                      stroke="oklch(0.65 0.05 240)"
                      style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                      label={{ value: 'Audio Quality (%)', position: 'insideBottom', offset: -5, style: { fill: 'oklch(0.65 0.05 240)' } }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="vhfConfidence"
                      name="Confidence"
                      domain={[0, 100]}
                      stroke="oklch(0.65 0.05 240)"
                      style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                      label={{ value: 'Confidence (%)', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.05 240)' } }}
                    />
                    <ZAxis range={[50, 400]} />
                    <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                    <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }} />
                    <Scatter 
                      name="VHF" 
                      data={timeSeriesData.filter(d => d.vhfCount > 0)} 
                      fill="oklch(0.75 0.20 140)"
                      fillOpacity={0.6}
                    />
                    <Scatter 
                      name="HF" 
                      data={timeSeriesData.map(d => ({ 
                        vhfAudioQuality: d.hfAudioQuality, 
                        vhfConfidence: d.hfConfidence,
                        timestamp: d.timestamp
                      })).filter((d: any) => d.vhfAudioQuality > 0)} 
                      fill="oklch(0.70 0.20 50)"
                      fillOpacity={0.6}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          <Card className="p-6 space-y-4">
            <div>
              <h4 className="font-semibold mb-1">Detailed Performance Breakdown</h4>
              <p className="text-xs text-muted-foreground">Accent-specific channel performance for filtered data</p>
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
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {detailedStats.map((stat, idx) => (
                    <tr key={idx} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 font-medium">{stat.accent}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant="outline" className="font-mono text-xs">
                          {stat.channel}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center font-mono">{stat.count}</td>
                      <td className="py-3 px-4 text-center font-mono font-medium">
                        {(stat.avgConfidence * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-center font-mono">
                        {(stat.avgAudioQuality * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-center font-mono">
                        {stat.successRate.toFixed(0)}%
                      </td>
                      <td className="py-3 px-4 text-center">
                        {stat.avgConfidence >= 0.85 ? (
                          <CheckCircle size={18} weight="fill" className="text-accent mx-auto" />
                        ) : stat.avgConfidence >= 0.70 ? (
                          <Target size={18} weight="fill" className="text-warning mx-auto" />
                        ) : (
                          <WarningCircle size={18} weight="fill" className="text-destructive mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {detailedStats.map((stat, idx) => (
              <Card key={idx} className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{stat.accent}</h4>
                      <Badge variant="outline" className="font-mono text-xs">{stat.channel}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{stat.count} communications</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold font-mono">{(stat.avgConfidence * 100).toFixed(1)}%</p>
                    <p className="text-xs text-muted-foreground">Confidence</p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-accent" />
                      <span className="text-xs text-muted-foreground">High</span>
                    </div>
                    <p className="text-lg font-bold font-mono">{stat.confidenceDistribution.high}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-warning" />
                      <span className="text-xs text-muted-foreground">Medium</span>
                    </div>
                    <p className="text-lg font-bold font-mono">{stat.confidenceDistribution.medium}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-destructive" />
                      <span className="text-xs text-muted-foreground">Low</span>
                    </div>
                    <p className="text-lg font-bold font-mono">{stat.confidenceDistribution.low}</p>
                  </div>
                </div>

                {Object.keys(stat.commandTypes).length > 0 && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Top Command Types</p>
                      {Object.entries(stat.commandTypes)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 3)
                        .map(([type, count]) => (
                          <div key={type} className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{type.replace(/_/g, ' ')}</span>
                            <span className="font-mono font-semibold">{count}</span>
                          </div>
                        ))}
                    </div>
                  </>
                )}
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
