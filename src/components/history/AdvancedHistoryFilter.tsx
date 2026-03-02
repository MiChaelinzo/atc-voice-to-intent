import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ProcessedCommand } from '@/App'
import { format } from 'date-fns'
import { CheckCircle, WarningCircle, Radio, MagnifyingGlass, FunnelSimple, X, DownloadSimple } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface AdvancedHistoryFilterProps {
  commandHistory: ProcessedCommand[]
}

export default function AdvancedHistoryFilter({ commandHistory }: AdvancedHistoryFilterProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [channelFilter, setChannelFilter] = useState<'all' | 'VHF' | 'HF'>('all')
  const [accentFilter, setAccentFilter] = useState<string>('all')
  const [confidenceFilter, setConfidenceFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [flaggedOnly, setFlaggedOnly] = useState(false)
  const [commandTypeFilter, setCommandTypeFilter] = useState<string>('all')

  const uniqueAccents = Array.from(new Set(commandHistory.map(cmd => cmd.accent))).sort()
  const uniqueCommandTypes = Array.from(
    new Set(commandHistory.flatMap(cmd => cmd.commands.map(c => c.type)))
  ).sort()

  const filteredCommands = commandHistory.filter(cmd => {
    if (searchTerm && !cmd.transcription.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }

    if (channelFilter !== 'all' && cmd.channelType !== channelFilter) {
      return false
    }

    if (accentFilter !== 'all' && cmd.accent !== accentFilter) {
      return false
    }

    if (confidenceFilter !== 'all') {
      if (confidenceFilter === 'high' && cmd.confidence < 0.85) return false
      if (confidenceFilter === 'medium' && (cmd.confidence < 0.70 || cmd.confidence >= 0.85)) return false
      if (confidenceFilter === 'low' && cmd.confidence >= 0.70) return false
    }

    if (flaggedOnly && !cmd.flagged) {
      return false
    }

    if (commandTypeFilter !== 'all') {
      if (!cmd.commands.some(c => c.type === commandTypeFilter)) {
        return false
      }
    }

    return true
  })

  const clearFilters = () => {
    setSearchTerm('')
    setChannelFilter('all')
    setAccentFilter('all')
    setConfidenceFilter('all')
    setFlaggedOnly(false)
    setCommandTypeFilter('all')
  }

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Channel', 'Accent', 'Confidence', 'Audio Quality', 'Transcription', 'Commands', 'Flagged']
    const rows = filteredCommands.map(cmd => [
      format(cmd.timestamp, 'yyyy-MM-dd HH:mm:ss'),
      cmd.channelType,
      cmd.accent,
      (cmd.confidence * 100).toFixed(1),
      (cmd.audioQuality * 100).toFixed(1),
      `"${cmd.transcription.replace(/"/g, '""')}"`,
      cmd.commands.map(c => c.type).join('; '),
      cmd.flagged ? 'Yes' : 'No'
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `atc-history-${format(Date.now(), 'yyyy-MM-dd-HHmmss')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('History exported to CSV')
  }

  const exportToJSON = () => {
    const json = JSON.stringify(filteredCommands, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `atc-history-${format(Date.now(), 'yyyy-MM-dd-HHmmss')}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('History exported to JSON')
  }

  const activeFilterCount = [
    searchTerm !== '',
    channelFilter !== 'all',
    accentFilter !== 'all',
    confidenceFilter !== 'all',
    flaggedOnly,
    commandTypeFilter !== 'all'
  ].filter(Boolean).length

  if (commandHistory.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <p className="text-lg font-semibold text-muted-foreground">No History Available</p>
          <p className="text-sm text-muted-foreground">Processed communications will appear here</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold mb-1">Advanced Filters & Search</h2>
            <p className="text-sm text-muted-foreground">
              {filteredCommands.length} of {commandHistory.length} communications
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <Button onClick={clearFilters} variant="ghost" size="sm" className="gap-2">
                <X size={16} weight="bold" />
                Clear Filters ({activeFilterCount})
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium">Search Transcription</label>
            <div className="relative">
              <MagnifyingGlass 
                size={16} 
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" 
              />
              <Input
                placeholder="Search text..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Channel Type</label>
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
            <label className="text-sm font-medium">Accent</label>
            <Select value={accentFilter} onValueChange={setAccentFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Accents</SelectItem>
                {uniqueAccents.map(accent => (
                  <SelectItem key={accent} value={accent}>{accent}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Confidence Level</label>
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

          <div className="space-y-2">
            <label className="text-sm font-medium">Command Type</label>
            <Select value={commandTypeFilter} onValueChange={setCommandTypeFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Commands</SelectItem>
                {uniqueCommandTypes.map(type => (
                  <SelectItem key={type} value={type}>{type.replace(/_/g, ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Quality Issues</label>
            <Button
              variant={flaggedOnly ? 'default' : 'outline'}
              onClick={() => setFlaggedOnly(!flaggedOnly)}
              className="w-full gap-2"
            >
              <FunnelSimple size={16} weight="fill" />
              {flaggedOnly ? 'Showing Flagged Only' : 'Show Flagged Only'}
            </Button>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button onClick={exportToCSV} variant="outline" size="sm" className="gap-2">
              <DownloadSimple size={16} weight="fill" />
              Export CSV
            </Button>
            <Button onClick={exportToJSON} variant="outline" size="sm" className="gap-2">
              <DownloadSimple size={16} weight="fill" />
              Export JSON
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-1">Filtered Results</h3>
            <p className="text-xs text-muted-foreground">
              {filteredCommands.length} communication{filteredCommands.length !== 1 ? 's' : ''} match your criteria
            </p>
          </div>

          <ScrollArea className="h-[calc(100vh-500px)]">
            <div className="space-y-4 pr-4">
              {filteredCommands.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No communications match your filters</p>
                </div>
              ) : (
                filteredCommands.map((cmd) => (
                  <Card key={cmd.id} className="p-5 space-y-4 border-border bg-card/30">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="gap-1 font-mono">
                            <Radio size={14} weight="fill" />
                            {cmd.channelType}
                          </Badge>
                          <Badge variant="outline">{cmd.accent}</Badge>
                          <Badge variant={cmd.confidence >= 0.85 ? 'default' : cmd.confidence >= 0.70 ? 'secondary' : 'destructive'}>
                            <div className="flex items-center gap-1">
                              {cmd.confidence >= 0.75 ? (
                                <CheckCircle size={14} weight="fill" />
                              ) : (
                                <WarningCircle size={14} weight="fill" />
                              )}
                              {(cmd.confidence * 100).toFixed(0)}%
                            </div>
                          </Badge>
                          {cmd.flagged && (
                            <Badge variant="destructive">Flagged</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">
                          {format(cmd.timestamp, 'PPpp')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Transcription</p>
                      <div className="p-3 bg-muted/30 rounded-md border border-border">
                        <p className="font-mono text-sm leading-relaxed">{cmd.transcription}</p>
                      </div>
                    </div>

                    {cmd.commands.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">
                          Extracted Commands ({cmd.commands.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {cmd.commands.map((command, idx) => (
                            <Badge key={idx} variant="secondary" className="font-mono text-xs">
                              {command.type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border text-xs">
                      <div>
                        <span className="text-muted-foreground">Audio Quality: </span>
                        <span className="font-mono font-medium">{(cmd.audioQuality * 100).toFixed(0)}%</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Commands: </span>
                        <span className="font-mono font-medium">{cmd.commands.length}</span>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </Card>
    </div>
  )
}
