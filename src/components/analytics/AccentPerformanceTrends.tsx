import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProcessedCommand } from '@/App'
import { useMemo, useState } from 'react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TrendUp, CalendarBlank } from '@phosphor-icons/react'
import { format } from 'date-fns'

interface AccentPerformanceTrendsProps {
  commandHistory: ProcessedCommand[]
}

interface TimeSeriesDataPoint {
  timestamp: string
  date: number
  [accent: string]: number | string
}

interface AccentTrendData {
  accent: string
  dataPoints: Array<{
    timestamp: string
    avgConfidence: number
    count: number
  }>
  overallTrend: 'improving' | 'declining' | 'stable'
  trendPercentage: number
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

export default function AccentPerformanceTrends({ commandHistory }: AccentPerformanceTrendsProps) {
  const [timeWindow, setTimeWindow] = useState<keyof typeof TIME_WINDOWS>('24h')
  const [selectedAccent, setSelectedAccent] = useState<string>('all')
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('line')

  const { timeSeriesData, accentTrends, availableAccents, filteredHistory } = useMemo(() => {
    if (commandHistory.length === 0) {
      return {
        timeSeriesData: [],
        accentTrends: [],
        availableAccents: [],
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
        accentTrends: [],
        availableAccents: [],
        filteredHistory: []
      }
    }

    const accents = Array.from(new Set(filtered.map(cmd => cmd.accent)))
    
    const groupingInterval = GROUPING_INTERVALS[timeWindow] * 60 * 1000

    const timeGroups = new Map<number, Map<string, { sum: number; count: number }>>()
    
    filtered.forEach(cmd => {
      const groupKey = Math.floor(cmd.timestamp / groupingInterval) * groupingInterval
      
      if (!timeGroups.has(groupKey)) {
        timeGroups.set(groupKey, new Map())
      }
      
      const accentGroup = timeGroups.get(groupKey)!
      const accentData = accentGroup.get(cmd.accent) || { sum: 0, count: 0 }
      accentData.sum += cmd.confidence
      accentData.count += 1
      accentGroup.set(cmd.accent, accentData)
    })

    const sortedTimeKeys = Array.from(timeGroups.keys()).sort((a, b) => a - b)
    
    const timeSeriesData: TimeSeriesDataPoint[] = sortedTimeKeys.map(timeKey => {
      const dataPoint: TimeSeriesDataPoint = {
        timestamp: format(new Date(timeKey), timeWindow === '1h' || timeWindow === '6h' ? 'HH:mm' : 'MM/dd HH:mm'),
        date: timeKey
      }
      
      const accentGroup = timeGroups.get(timeKey)!
      accents.forEach(accent => {
        const data = accentGroup.get(accent)
        dataPoint[accent] = data ? (data.sum / data.count) * 100 : 0
      })
      
      return dataPoint
    })

    const accentTrends: AccentTrendData[] = accents.map(accent => {
      const accentCommands = filtered.filter(cmd => cmd.accent === accent).sort((a, b) => a.timestamp - b.timestamp)
      
      const dataPoints = sortedTimeKeys
        .map(timeKey => {
          const accentGroup = timeGroups.get(timeKey)!
          const data = accentGroup.get(accent)
          return {
            timestamp: format(new Date(timeKey), 'MM/dd HH:mm'),
            avgConfidence: data ? data.sum / data.count : 0,
            count: data ? data.count : 0
          }
        })
        .filter(dp => dp.count > 0)

      let overallTrend: 'improving' | 'declining' | 'stable' = 'stable'
      let trendPercentage = 0

      if (dataPoints.length >= 2) {
        const firstHalfEnd = Math.floor(dataPoints.length / 2)
        const firstHalfAvg = dataPoints.slice(0, firstHalfEnd).reduce((sum, dp) => sum + dp.avgConfidence, 0) / firstHalfEnd
        const secondHalfAvg = dataPoints.slice(firstHalfEnd).reduce((sum, dp) => sum + dp.avgConfidence, 0) / (dataPoints.length - firstHalfEnd)
        
        trendPercentage = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100
        
        if (Math.abs(trendPercentage) < 2) {
          overallTrend = 'stable'
        } else if (trendPercentage > 0) {
          overallTrend = 'improving'
        } else {
          overallTrend = 'declining'
        }
      }

      return {
        accent,
        dataPoints,
        overallTrend,
        trendPercentage
      }
    })

    return {
      timeSeriesData,
      accentTrends,
      availableAccents: accents,
      filteredHistory: filtered
    }
  }, [commandHistory, timeWindow])

  if (commandHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <TrendUp size={48} weight="duotone" className="text-muted-foreground mx-auto" />
          <p className="text-lg font-semibold text-muted-foreground">No Trend Data Available</p>
          <p className="text-sm text-muted-foreground">Process more ATC communications to view performance trends over time</p>
        </div>
      </Card>
    )
  }

  if (filteredHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <CalendarBlank size={48} weight="duotone" className="text-muted-foreground mx-auto" />
          <p className="text-lg font-semibold text-muted-foreground">No Data in Selected Time Window</p>
          <p className="text-sm text-muted-foreground">Try selecting a different time range or process more communications</p>
        </div>
      </Card>
    )
  }

  const displayedAccents = selectedAccent === 'all' ? availableAccents : [selectedAccent]
  const ACCENT_COLORS = [
    'oklch(0.75 0.20 140)',
    'oklch(0.70 0.20 50)',
    'oklch(0.65 0.20 280)',
    'oklch(0.70 0.18 200)',
    'oklch(0.68 0.22 340)',
    'oklch(0.72 0.19 160)',
  ]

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
              <span className="font-mono font-semibold">{entry.value.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold mb-1">Accent Performance Trends</h3>
          <p className="text-sm text-muted-foreground">Recognition confidence over time by accent profile</p>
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

          <Select value={selectedAccent} onValueChange={setSelectedAccent}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select accent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accents</SelectItem>
              {availableAccents.map(accent => (
                <SelectItem key={accent} value={accent}>{accent}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={chartType} onValueChange={(value) => setChartType(value as 'line' | 'area' | 'bar')}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="line">Line Chart</SelectItem>
              <SelectItem value="area">Area Chart</SelectItem>
              <SelectItem value="bar">Bar Chart</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="p-6 space-y-4">
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'line' ? (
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
                <Legend 
                  wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }}
                />
                {displayedAccents.map((accent, idx) => (
                  <Line
                    key={accent}
                    type="monotone"
                    dataKey={accent}
                    stroke={ACCENT_COLORS[idx % ACCENT_COLORS.length]}
                    strokeWidth={2}
                    dot={{ fill: ACCENT_COLORS[idx % ACCENT_COLORS.length], r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            ) : chartType === 'area' ? (
              <AreaChart data={timeSeriesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                <Legend 
                  wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }}
                />
                {displayedAccents.map((accent, idx) => (
                  <Area
                    key={accent}
                    type="monotone"
                    dataKey={accent}
                    stroke={ACCENT_COLORS[idx % ACCENT_COLORS.length]}
                    fill={ACCENT_COLORS[idx % ACCENT_COLORS.length]}
                    fillOpacity={0.6}
                    strokeWidth={2}
                  />
                ))}
              </AreaChart>
            ) : (
              <BarChart data={timeSeriesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                <Legend 
                  wrapperStyle={{ fontSize: '12px', fontFamily: 'Space Grotesk' }}
                />
                {displayedAccents.map((accent, idx) => (
                  <Bar
                    key={accent}
                    dataKey={accent}
                    fill={ACCENT_COLORS[idx % ACCENT_COLORS.length]}
                  />
                ))}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accentTrends
          .filter(trend => selectedAccent === 'all' || trend.accent === selectedAccent)
          .map((trend, idx) => (
            <Card key={trend.accent} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <h4 className="font-semibold">{trend.accent}</h4>
                  <p className="text-xs text-muted-foreground">{trend.dataPoints.length} data points</p>
                </div>
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: ACCENT_COLORS[idx % ACCENT_COLORS.length] }}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Trend</span>
                <div className="flex items-center gap-2">
                  {trend.overallTrend === 'improving' ? (
                    <TrendUp size={18} weight="fill" className="text-accent" />
                  ) : trend.overallTrend === 'declining' ? (
                    <TrendUp size={18} weight="fill" className="text-destructive rotate-180" />
                  ) : (
                    <div className="w-4 h-0.5 bg-muted-foreground" />
                  )}
                  <Badge 
                    variant={
                      trend.overallTrend === 'improving' ? 'default' : 
                      trend.overallTrend === 'declining' ? 'destructive' : 
                      'secondary'
                    }
                    className="font-mono text-xs"
                  >
                    {trend.overallTrend === 'stable' ? 'Stable' : `${trend.trendPercentage > 0 ? '+' : ''}${trend.trendPercentage.toFixed(1)}%`}
                  </Badge>
                </div>
              </div>

              {trend.dataPoints.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Latest</span>
                    <span className="font-mono font-semibold">
                      {(trend.dataPoints[trend.dataPoints.length - 1].avgConfidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Average</span>
                    <span className="font-mono font-semibold">
                      {(trend.dataPoints.reduce((sum, dp) => sum + dp.avgConfidence, 0) / trend.dataPoints.length * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              )}
            </Card>
          ))}
      </div>
    </div>
  )
}
