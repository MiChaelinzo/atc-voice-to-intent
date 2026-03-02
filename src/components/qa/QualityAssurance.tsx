import { useState, useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ProcessedCommand } from '@/App'
import { format } from 'date-fns'
import { 
  CheckCircle, 
  WarningCircle, 
  Radio, 
  ThumbsUp, 
  ThumbsDown, 
  PencilSimple,
  CheckSquare,
  XSquare
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { useKV } from '@github/spark/hooks'

interface QAReview {
  commandId: string
  status: 'approved' | 'rejected' | 'corrected'
  correctedTranscription?: string
  notes?: string
  reviewedAt: number
  reviewedBy?: string
}

interface QualityAssuranceProps {
  commandHistory: ProcessedCommand[]
}

export default function QualityAssurance({ commandHistory }: QualityAssuranceProps) {
  const [reviews = {}, setReviews] = useKV<Record<string, QAReview>>('atc-qa-reviews', {})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [editMode, setEditMode] = useState(false)
  const [correctedText, setCorrectedText] = useState('')
  const [notes, setNotes] = useState('')

  const flaggedCommands = useMemo(() => 
    commandHistory.filter(cmd => cmd.flagged && !reviews[cmd.id]),
    [commandHistory, reviews]
  )

  const reviewedCommands = useMemo(() =>
    commandHistory.filter(cmd => reviews[cmd.id]),
    [commandHistory, reviews]
  )

  const currentCommand = flaggedCommands[currentIndex]

  const handleApprove = () => {
    if (!currentCommand) return

    setReviews((current) => ({
      ...current,
      [currentCommand.id]: {
        commandId: currentCommand.id,
        status: 'approved',
        notes: notes.trim() || undefined,
        reviewedAt: Date.now()
      }
    }))

    toast.success('Command approved')
    resetForm()
    moveNext()
  }

  const handleReject = () => {
    if (!currentCommand) return

    setReviews((current) => ({
      ...current,
      [currentCommand.id]: {
        commandId: currentCommand.id,
        status: 'rejected',
        notes: notes.trim() || undefined,
        reviewedAt: Date.now()
      }
    }))

    toast.warning('Command rejected')
    resetForm()
    moveNext()
  }

  const handleCorrect = () => {
    if (!currentCommand || !correctedText.trim()) {
      toast.error('Please provide a corrected transcription')
      return
    }

    setReviews((current) => ({
      ...current,
      [currentCommand.id]: {
        commandId: currentCommand.id,
        status: 'corrected',
        correctedTranscription: correctedText.trim(),
        notes: notes.trim() || undefined,
        reviewedAt: Date.now()
      }
    }))

    toast.success('Command corrected')
    resetForm()
    moveNext()
  }

  const resetForm = () => {
    setEditMode(false)
    setCorrectedText('')
    setNotes('')
  }

  const moveNext = () => {
    if (currentIndex < flaggedCommands.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      setCurrentIndex(0)
    }
  }

  const movePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const stats = useMemo(() => {
    const total = commandHistory.filter(cmd => cmd.flagged).length
    const approved = reviewedCommands.filter(cmd => reviews[cmd.id]?.status === 'approved').length
    const rejected = reviewedCommands.filter(cmd => reviews[cmd.id]?.status === 'rejected').length
    const corrected = reviewedCommands.filter(cmd => reviews[cmd.id]?.status === 'corrected').length
    const pending = total - (approved + rejected + corrected)

    return { total, approved, rejected, corrected, pending }
  }, [commandHistory, reviewedCommands, reviews])

  if (stats.total === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-3">
          <CheckCircle size={48} weight="fill" className="mx-auto text-accent" />
          <p className="text-lg font-semibold">No Flagged Communications</p>
          <p className="text-sm text-muted-foreground">All processed communications meet quality thresholds</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Total Flagged</p>
          <p className="text-2xl font-bold font-mono">{stats.total}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Pending</p>
          <p className="text-2xl font-bold font-mono text-warning">{stats.pending}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Approved</p>
          <p className="text-2xl font-bold font-mono text-accent">{stats.approved}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Corrected</p>
          <p className="text-2xl font-bold font-mono">{stats.corrected}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Rejected</p>
          <p className="text-2xl font-bold font-mono text-destructive">{stats.rejected}</p>
        </Card>
      </div>

      {flaggedCommands.length > 0 && currentCommand ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Review Queue</h2>
                  <p className="text-sm text-muted-foreground">
                    {currentIndex + 1} of {flaggedCommands.length} pending
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={movePrevious}
                    disabled={currentIndex === 0}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={moveNext}
                    disabled={currentIndex === flaggedCommands.length - 1}
                  >
                    Next
                  </Button>
                </div>
              </div>

              <Progress 
                value={((currentIndex + 1) / flaggedCommands.length) * 100} 
                className="h-2" 
              />

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="gap-1 font-mono">
                    <Radio size={14} weight="fill" />
                    {currentCommand.channelType}
                  </Badge>
                  <Badge variant="outline">{currentCommand.accent}</Badge>
                  <Badge variant="destructive">
                    <div className="flex items-center gap-1">
                      <WarningCircle size={14} weight="fill" />
                      {(currentCommand.confidence * 100).toFixed(0)}% confidence
                    </div>
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground font-mono">
                  {format(currentCommand.timestamp, 'PPpp')}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <p className="text-sm font-medium">Original Transcription</p>
                <div className="p-4 bg-muted/30 rounded-md border border-border">
                  <p className="font-mono text-sm leading-relaxed">{currentCommand.transcription}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Audio Quality: </span>
                  <span className="font-mono font-medium">
                    {(currentCommand.audioQuality * 100).toFixed(0)}%
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Commands: </span>
                  <span className="font-mono font-medium">{currentCommand.commands.length}</span>
                </div>
              </div>

              {currentCommand.commands.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Extracted Commands</p>
                  <div className="flex flex-wrap gap-2">
                    {currentCommand.commands.map((cmd, idx) => (
                      <Badge key={idx} variant="secondary" className="font-mono text-xs">
                        {cmd.type}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-1">Quality Review</h3>
              <p className="text-sm text-muted-foreground">Approve, reject, or correct this communication</p>
            </div>

            <div className="space-y-4">
              {editMode && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Corrected Transcription</label>
                  <Textarea
                    value={correctedText}
                    onChange={(e) => setCorrectedText(e.target.value)}
                    placeholder="Enter the corrected transcription..."
                    className="min-h-[120px] font-mono text-sm"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Review Notes (Optional)</label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any notes about this review..."
                  className="min-h-[80px]"
                />
              </div>

              <Separator />

              <div className="space-y-3">
                {!editMode ? (
                  <>
                    <Button
                      onClick={handleApprove}
                      className="w-full gap-2"
                      variant="default"
                    >
                      <ThumbsUp size={18} weight="fill" />
                      Approve (Accept as-is)
                    </Button>

                    <Button
                      onClick={() => {
                        setEditMode(true)
                        setCorrectedText(currentCommand.transcription)
                      }}
                      className="w-full gap-2"
                      variant="secondary"
                    >
                      <PencilSimple size={18} weight="fill" />
                      Correct Transcription
                    </Button>

                    <Button
                      onClick={handleReject}
                      className="w-full gap-2"
                      variant="destructive"
                    >
                      <ThumbsDown size={18} weight="fill" />
                      Reject (Unusable)
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={handleCorrect}
                      className="w-full gap-2"
                      variant="default"
                    >
                      <CheckSquare size={18} weight="fill" />
                      Save Correction
                    </Button>

                    <Button
                      onClick={resetForm}
                      className="w-full gap-2"
                      variant="outline"
                    >
                      <XSquare size={18} weight="fill" />
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="space-y-3">
            <CheckCircle size={48} weight="fill" className="mx-auto text-accent" />
            <p className="text-lg font-semibold">All Reviews Complete</p>
            <p className="text-sm text-muted-foreground">
              {stats.total} flagged communication{stats.total !== 1 ? 's' : ''} reviewed
            </p>
          </div>
        </Card>
      )}

      {reviewedCommands.length > 0 && (
        <Card className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-1">Review History</h3>
            <p className="text-xs text-muted-foreground">
              {reviewedCommands.length} communication{reviewedCommands.length !== 1 ? 's' : ''} reviewed
            </p>
          </div>

          <ScrollArea className="h-[400px]">
            <div className="space-y-3 pr-4">
              {reviewedCommands.map((cmd) => {
                const review = reviews[cmd.id]
                return (
                  <Card key={cmd.id} className="p-4 space-y-3 border-border bg-card/30">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <Badge variant="outline" className="font-mono text-xs">
                            {cmd.channelType}
                          </Badge>
                          <Badge variant="outline" className="text-xs">{cmd.accent}</Badge>
                          {review.status === 'approved' && (
                            <Badge variant="default" className="gap-1">
                              <ThumbsUp size={12} weight="fill" />
                              Approved
                            </Badge>
                          )}
                          {review.status === 'rejected' && (
                            <Badge variant="destructive" className="gap-1">
                              <ThumbsDown size={12} weight="fill" />
                              Rejected
                            </Badge>
                          )}
                          {review.status === 'corrected' && (
                            <Badge variant="secondary" className="gap-1">
                              <PencilSimple size={12} weight="fill" />
                              Corrected
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">
                          Reviewed {format(review.reviewedAt, 'PPp')}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs">
                      <p className="text-muted-foreground mb-1">Original:</p>
                      <p className="font-mono leading-relaxed">{cmd.transcription}</p>
                    </div>

                    {review.correctedTranscription && (
                      <div className="text-xs">
                        <p className="text-muted-foreground mb-1">Corrected:</p>
                        <p className="font-mono leading-relaxed text-accent">{review.correctedTranscription}</p>
                      </div>
                    )}

                    {review.notes && (
                      <div className="text-xs pt-2 border-t border-border">
                        <p className="text-muted-foreground mb-1">Notes:</p>
                        <p>{review.notes}</p>
                      </div>
                    )}
                  </Card>
                )
              })}
            </div>
          </ScrollArea>
        </Card>
      )}
    </div>
  )
}
