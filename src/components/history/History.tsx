import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ProcessedCommand } from '@/App'
import { format } from 'date-fns'
import { CheckCircle, WarningCircle, Radio } from '@phosphor-icons/react'

interface HistoryProps {
  commandHistory: ProcessedCommand[]
}

export default function History({ commandHistory }: HistoryProps) {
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
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold mb-1">Communication History</h2>
          <p className="text-sm text-muted-foreground">Complete log of all processed ATC communications</p>
        </div>

        <ScrollArea className="h-[calc(100vh-300px)]">
          <div className="space-y-4 pr-4">
            {commandHistory.map((cmd) => (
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
            ))}
          </div>
        </ScrollArea>
      </div>
    </Card>
  )
}
