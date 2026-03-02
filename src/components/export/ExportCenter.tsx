import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { ProcessedCommand } from '@/App'
import { toast } from 'sonner'
import { 
  Download, 
  FileJs, 
  FileCsv, 
  FileText,
  CheckCircle,
  Calendar,
  FunnelSimple
} from '@phosphor-icons/react'

interface ExportCenterProps {
  commandHistory: ProcessedCommand[]
}

export default function ExportCenter({ commandHistory }: ExportCenterProps) {
  const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'txt'>('json')
  const [includeTranscriptions, setIncludeTranscriptions] = useState(true)
  const [includeCommands, setIncludeCommands] = useState(true)
  const [includeMetadata, setIncludeMetadata] = useState(true)
  const [channelFilter, setChannelFilter] = useState<'all' | 'VHF' | 'HF'>('all')
  const [confidenceFilter, setConfidenceFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month'>('all')

  const getFilteredData = () => {
    let filtered = [...commandHistory]

    if (channelFilter !== 'all') {
      filtered = filtered.filter(cmd => cmd.channelType === channelFilter)
    }

    if (confidenceFilter !== 'all') {
      filtered = filtered.filter(cmd => {
        if (confidenceFilter === 'high') return cmd.confidence >= 0.85
        if (confidenceFilter === 'medium') return cmd.confidence >= 0.70 && cmd.confidence < 0.85
        if (confidenceFilter === 'low') return cmd.confidence < 0.70
        return true
      })
    }

    if (dateRange !== 'all') {
      const now = Date.now()
      const dayMs = 24 * 60 * 60 * 1000
      filtered = filtered.filter(cmd => {
        const age = now - cmd.timestamp
        if (dateRange === 'today') return age < dayMs
        if (dateRange === 'week') return age < 7 * dayMs
        if (dateRange === 'month') return age < 30 * dayMs
        return true
      })
    }

    return filtered
  }

  const exportAsJSON = () => {
    const filtered = getFilteredData()
    const data = filtered.map(cmd => ({
      ...(includeMetadata && {
        id: cmd.id,
        timestamp: new Date(cmd.timestamp).toISOString(),
        channelType: cmd.channelType,
        accent: cmd.accent,
        confidence: cmd.confidence,
        audioQuality: cmd.audioQuality,
        flagged: cmd.flagged
      }),
      ...(includeTranscriptions && {
        transcription: cmd.transcription
      }),
      ...(includeCommands && {
        commands: cmd.commands
      })
    }))

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    downloadFile(blob, `atc-export-${Date.now()}.json`)
    toast.success(`Exported ${filtered.length} records as JSON`)
  }

  const exportAsCSV = () => {
    const filtered = getFilteredData()
    const headers = []
    
    if (includeMetadata) {
      headers.push('ID', 'Timestamp', 'Channel', 'Accent', 'Confidence', 'Audio Quality', 'Flagged')
    }
    if (includeTranscriptions) {
      headers.push('Transcription')
    }
    if (includeCommands) {
      headers.push('Command Count', 'Command Types', 'Command Details')
    }

    const rows = filtered.map(cmd => {
      const row = []
      
      if (includeMetadata) {
        row.push(
          cmd.id,
          new Date(cmd.timestamp).toISOString(),
          cmd.channelType,
          cmd.accent,
          cmd.confidence.toFixed(3),
          cmd.audioQuality.toFixed(3),
          cmd.flagged ? 'Yes' : 'No'
        )
      }
      if (includeTranscriptions) {
        row.push(`"${cmd.transcription.replace(/"/g, '""')}"`)
      }
      if (includeCommands) {
        row.push(
          cmd.commands.length,
          cmd.commands.map(c => c.type).join('; '),
          `"${JSON.stringify(cmd.commands).replace(/"/g, '""')}"`
        )
      }
      
      return row.join(',')
    })

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    downloadFile(blob, `atc-export-${Date.now()}.csv`)
    toast.success(`Exported ${filtered.length} records as CSV`)
  }

  const exportAsText = () => {
    const filtered = getFilteredData()
    const lines: string[] = [
      '='.repeat(80),
      'AIR Lab - ATC Command Recognition Export',
      `Generated: ${new Date().toISOString()}`,
      `Total Records: ${filtered.length}`,
      '='.repeat(80),
      ''
    ]

    filtered.forEach((cmd, idx) => {
      lines.push(`[${idx + 1}] Command ID: ${cmd.id}`)
      
      if (includeMetadata) {
        lines.push(`Timestamp: ${new Date(cmd.timestamp).toISOString()}`)
        lines.push(`Channel: ${cmd.channelType}`)
        lines.push(`Accent: ${cmd.accent}`)
        lines.push(`Confidence: ${(cmd.confidence * 100).toFixed(1)}%`)
        lines.push(`Audio Quality: ${(cmd.audioQuality * 100).toFixed(1)}%`)
        lines.push(`Flagged: ${cmd.flagged ? 'Yes' : 'No'}`)
      }
      
      if (includeTranscriptions) {
        lines.push(`\nTranscription:\n${cmd.transcription}`)
      }
      
      if (includeCommands && cmd.commands.length > 0) {
        lines.push(`\nExtracted Commands (${cmd.commands.length}):`)
        cmd.commands.forEach((command, cIdx) => {
          lines.push(`  ${cIdx + 1}. ${command.type}`)
          lines.push(`     Confidence: ${(command.confidence * 100).toFixed(1)}%`)
          lines.push(`     Parameters: ${JSON.stringify(command.parameters, null, 6)}`)
        })
      }
      
      lines.push('\n' + '-'.repeat(80) + '\n')
    })

    const text = lines.join('\n')
    const blob = new Blob([text], { type: 'text/plain' })
    downloadFile(blob, `atc-export-${Date.now()}.txt`)
    toast.success(`Exported ${filtered.length} records as text`)
  }

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleExport = () => {
    if (exportFormat === 'json') exportAsJSON()
    else if (exportFormat === 'csv') exportAsCSV()
    else if (exportFormat === 'txt') exportAsText()
  }

  const filteredCount = getFilteredData().length

  if (commandHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <p className="text-lg font-semibold text-muted-foreground">No Data Available</p>
          <p className="text-sm text-muted-foreground">Process ATC communications to enable export functionality</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-1">Export Configuration</h2>
          <p className="text-sm text-muted-foreground">Configure export format and content options</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Export Format</Label>
            <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as any)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="json">
                  <div className="flex items-center gap-2">
                    <FileJs size={16} weight="fill" />
                    JSON - Structured Data
                  </div>
                </SelectItem>
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <FileCsv size={16} weight="fill" />
                    CSV - Spreadsheet Compatible
                  </div>
                </SelectItem>
                <SelectItem value="txt">
                  <div className="flex items-center gap-2">
                    <FileText size={16} weight="fill" />
                    TXT - Human Readable Report
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-3">
            <Label>Include in Export</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="metadata" 
                  checked={includeMetadata}
                  onCheckedChange={(checked) => setIncludeMetadata(!!checked)}
                />
                <Label htmlFor="metadata" className="font-normal cursor-pointer">
                  Metadata (timestamp, channel, accent, confidence scores)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="transcriptions" 
                  checked={includeTranscriptions}
                  onCheckedChange={(checked) => setIncludeTranscriptions(!!checked)}
                />
                <Label htmlFor="transcriptions" className="font-normal cursor-pointer">
                  Transcriptions (full speech-to-text output)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="commands" 
                  checked={includeCommands}
                  onCheckedChange={(checked) => setIncludeCommands(!!checked)}
                />
                <Label htmlFor="commands" className="font-normal cursor-pointer">
                  Extracted Commands (structured intent data)
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <FunnelSimple size={14} />
                Channel Type
              </Label>
              <Select value={channelFilter} onValueChange={(v) => setChannelFilter(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Channels</SelectItem>
                  <SelectItem value="VHF">VHF Only</SelectItem>
                  <SelectItem value="HF">HF Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <CheckCircle size={14} />
                Confidence Level
              </Label>
              <Select value={confidenceFilter} onValueChange={(v) => setConfidenceFilter(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="high">High (≥85%)</SelectItem>
                  <SelectItem value="medium">Medium (70-84%)</SelectItem>
                  <SelectItem value="low">Low (&lt;70%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Calendar size={14} />
              Date Range
            </Label>
            <Select value={dateRange} onValueChange={(v) => setDateRange(v as any)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Past Week</SelectItem>
                <SelectItem value="month">Past Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Export Preview</h2>
            <p className="text-sm text-muted-foreground">Summary of data to be exported</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-muted/30 rounded-lg border border-border">
              <p className="text-xs text-muted-foreground mb-1">Total Available</p>
              <p className="text-2xl font-bold font-mono">{commandHistory.length}</p>
            </div>
            <div className="p-4 bg-accent/10 rounded-lg border border-accent">
              <p className="text-xs text-muted-foreground mb-1">Will Export</p>
              <p className="text-2xl font-bold font-mono text-accent">{filteredCount}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Format</span>
              <Badge variant="outline" className="font-mono uppercase">
                {exportFormat}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Channel Filter</span>
              <Badge variant="outline">
                {channelFilter === 'all' ? 'All Channels' : channelFilter}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Confidence Filter</span>
              <Badge variant="outline">
                {confidenceFilter === 'all' ? 'All Levels' : `${confidenceFilter.charAt(0).toUpperCase() + confidenceFilter.slice(1)} Only`}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Date Range</span>
              <Badge variant="outline">
                {dateRange === 'all' ? 'All Time' : dateRange === 'today' ? 'Today' : dateRange === 'week' ? 'Past Week' : 'Past Month'}
              </Badge>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-xs">Content Included:</Label>
            <div className="flex flex-wrap gap-2">
              {includeMetadata && <Badge variant="secondary" className="text-xs">Metadata</Badge>}
              {includeTranscriptions && <Badge variant="secondary" className="text-xs">Transcriptions</Badge>}
              {includeCommands && <Badge variant="secondary" className="text-xs">Commands</Badge>}
              {!includeMetadata && !includeTranscriptions && !includeCommands && (
                <Badge variant="destructive" className="text-xs">No content selected</Badge>
              )}
            </div>
          </div>

          <Button 
            onClick={handleExport}
            disabled={filteredCount === 0 || (!includeMetadata && !includeTranscriptions && !includeCommands)}
            className="w-full gap-2 h-12 text-base"
            size="lg"
          >
            <Download size={20} weight="fill" />
            Export {filteredCount} Records
          </Button>

          {filteredCount === 0 && (
            <p className="text-xs text-center text-muted-foreground">
              No records match current filters
            </p>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-1">Quick Actions</h3>
            <p className="text-xs text-muted-foreground">Common export presets</p>
          </div>

          <div className="space-y-2">
            <Button 
              variant="outline" 
              className="w-full justify-start gap-2"
              onClick={() => {
                setExportFormat('json')
                setChannelFilter('all')
                setConfidenceFilter('all')
                setDateRange('all')
                setIncludeMetadata(true)
                setIncludeTranscriptions(true)
                setIncludeCommands(true)
                toast.info('Full dataset export configured')
              }}
            >
              <FileJs size={16} weight="fill" />
              Full Dataset (JSON)
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full justify-start gap-2"
              onClick={() => {
                setExportFormat('csv')
                setChannelFilter('all')
                setConfidenceFilter('low')
                setDateRange('all')
                setIncludeMetadata(true)
                setIncludeTranscriptions(true)
                setIncludeCommands(false)
                toast.info('Flagged items export configured')
              }}
            >
              <FileCsv size={16} weight="fill" />
              Low Confidence Only (CSV)
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full justify-start gap-2"
              onClick={() => {
                setExportFormat('txt')
                setChannelFilter('all')
                setConfidenceFilter('all')
                setDateRange('today')
                setIncludeMetadata(true)
                setIncludeTranscriptions(true)
                setIncludeCommands(true)
                toast.info('Daily report export configured')
              }}
            >
              <FileText size={16} weight="fill" />
              Today's Report (TXT)
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
