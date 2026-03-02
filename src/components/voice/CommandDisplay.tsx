import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { CheckCircle, WarningCircle, WarningOctagon } from '@phosphor-icons/react'
import { ExtractedCommand } from '@/App'

interface CommandDisplayProps {
  command: ExtractedCommand
}

const COMMAND_LABELS: Record<string, string> = {
  ALTITUDE_CLEARANCE: 'Altitude Clearance',
  ALTITUDE_REPORT: 'Altitude Report',
  ALTITUDE_REQUEST: 'Altitude Request',
  HEADING_INSTRUCTION: 'Heading Instruction',
  RADAR_CONTACT: 'Radar Contact',
  POSITION_REPORT: 'Position Report',
  FREQUENCY_CHANGE: 'Frequency Change',
  ACKNOWLEDGMENT: 'Acknowledgment'
}

export default function CommandDisplay({ command }: CommandDisplayProps) {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.85) return 'text-accent'
    if (confidence >= 0.70) return 'text-warning'
    return 'text-destructive'
  }

  const getConfidenceIcon = (confidence: number) => {
    if (confidence >= 0.85) return <CheckCircle size={16} weight="fill" />
    if (confidence >= 0.70) return <WarningCircle size={16} weight="fill" />
    return <WarningOctagon size={16} weight="fill" />
  }

  return (
    <div className="border border-border rounded-md p-4 space-y-3 bg-card/50">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-medium">
              {COMMAND_LABELS[command.type] || command.type}
            </Badge>
            <Badge variant="secondary" className={`font-mono ${getConfidenceColor(command.confidence)}`}>
              <div className="flex items-center gap-1">
                {getConfidenceIcon(command.confidence)}
                {(command.confidence * 100).toFixed(0)}%
              </div>
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground font-mono italic">"{command.rawText}"</p>
        </div>
      </div>

      {Object.keys(command.parameters).length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Parameters</p>
            <div className="grid gap-2">
              {Object.entries(command.parameters).map(([key, value]) => (
                <div key={key} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className="font-mono font-medium text-foreground">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
