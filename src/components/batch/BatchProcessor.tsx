import { useState, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { UploadSimple, CheckCircle, WarningCircle, X, Pause, Play } from '@phosphor-icons/react'
import { ProcessedCommand } from '@/App'
import { toast } from 'sonner'

interface BatchProcessorProps {
  onBatchComplete: (commands: ProcessedCommand[]) => void
}

interface FileItem {
  id: string
  file: File
  status: 'pending' | 'processing' | 'complete' | 'error'
  progress: number
  result?: ProcessedCommand
  error?: string
}

const SAMPLE_TRANSCRIPTIONS = {
  VHF: [
    {
      text: "Singapore Control, Speedbird 52, passing flight level two-three-zero, descending flight level one-eight-zero",
      accent: "British",
      confidence: 0.94,
      audioQuality: 0.92,
      commands: [
        {
          type: "ALTITUDE_REPORT",
          parameters: { callsign: "SIA52", currentFL: 230, assignedFL: 180, status: "descending" },
          confidence: 0.96,
          rawText: "passing flight level two-three-zero, descending flight level one-eight-zero"
        }
      ]
    },
    {
      text: "Cathay 780, turn left heading zero-niner-zero, descend and maintain flight level two-five-zero",
      accent: "Cantonese",
      confidence: 0.88,
      audioQuality: 0.87,
      commands: [
        {
          type: "HEADING_INSTRUCTION",
          parameters: { callsign: "CPA780", heading: 90, direction: "left" },
          confidence: 0.91,
          rawText: "turn left heading zero-niner-zero"
        }
      ]
    }
  ],
  HF: [
    {
      text: "Singapore Radio, Qantas 12, position POLIN, time 0845, flight level three-five-zero",
      accent: "Australian",
      confidence: 0.76,
      audioQuality: 0.68,
      commands: [
        {
          type: "POSITION_REPORT",
          parameters: { callsign: "QFA12", position: "POLIN", time: "0845", flightLevel: 350 },
          confidence: 0.78,
          rawText: "position POLIN, time 0845, flight level three-five-zero"
        }
      ]
    }
  ]
}

export default function BatchProcessor({ onBatchComplete }: BatchProcessorProps) {
  const [files, setFiles] = useState<FileItem[]>([])
  const [channelType, setChannelType] = useState<'VHF' | 'HF'>('VHF')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles) return

    const newFiles: FileItem[] = Array.from(selectedFiles).map(file => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      status: 'pending',
      progress: 0
    }))

    setFiles(prev => [...prev, ...newFiles])
    toast.success(`Added ${selectedFiles.length} file(s) to batch queue`)
  }

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const processBatch = async () => {
    if (files.length === 0) {
      toast.error('No files to process')
      return
    }

    setIsProcessing(true)
    setIsPaused(false)
    const processedCommands: ProcessedCommand[] = []

    for (let i = 0; i < files.length; i++) {
      if (isPaused) break

      const fileItem = files[i]
      if (fileItem.status === 'complete') continue

      setFiles(prev => prev.map(f => 
        f.id === fileItem.id ? { ...f, status: 'processing', progress: 0 } : f
      ))

      for (let progress = 0; progress <= 100; progress += 10) {
        if (isPaused) break
        setFiles(prev => prev.map(f => 
          f.id === fileItem.id ? { ...f, progress } : f
        ))
        await new Promise(resolve => setTimeout(resolve, 50))
      }

      if (isPaused) break

      const samples = SAMPLE_TRANSCRIPTIONS[channelType]
      const sample = samples[Math.floor(Math.random() * samples.length)]

      const processedCommand: ProcessedCommand = {
        id: `batch-${fileItem.id}`,
        timestamp: Date.now(),
        channelType,
        accent: sample.accent,
        transcription: sample.text,
        confidence: sample.confidence,
        audioQuality: sample.audioQuality,
        commands: sample.commands,
        flagged: sample.confidence < 0.75 || sample.audioQuality < 0.70
      }

      processedCommands.push(processedCommand)

      setFiles(prev => prev.map(f => 
        f.id === fileItem.id 
          ? { ...f, status: 'complete', progress: 100, result: processedCommand } 
          : f
      ))
    }

    setIsProcessing(false)
    if (!isPaused && processedCommands.length > 0) {
      onBatchComplete(processedCommands)
      toast.success(`Batch processing complete: ${processedCommands.length} files processed`)
    }
  }

  const pauseProcessing = () => {
    setIsPaused(true)
    setIsProcessing(false)
    toast.info('Batch processing paused')
  }

  const resumeProcessing = () => {
    setIsPaused(false)
    processBatch()
  }

  const clearCompleted = () => {
    setFiles(prev => prev.filter(f => f.status !== 'complete'))
  }

  const totalFiles = files.length
  const completedFiles = files.filter(f => f.status === 'complete').length
  const errorFiles = files.filter(f => f.status === 'error').length

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-1">Batch Audio Processing</h2>
          <p className="text-sm text-muted-foreground">Upload and process multiple audio files simultaneously</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Channel Type</label>
            <Select value={channelType} onValueChange={(v) => setChannelType(v as 'VHF' | 'HF')} disabled={isProcessing}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="VHF">VHF - Very High Frequency</SelectItem>
                <SelectItem value="HF">HF - High Frequency (Oceanic)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              variant="outline"
              className="flex-1 gap-2"
            >
              <UploadSimple size={18} weight="fill" />
              Select Audio Files
            </Button>
            
            {files.length > 0 && !isProcessing && (
              <Button 
                onClick={processBatch}
                className="flex-1 gap-2"
              >
                <CheckCircle size={18} weight="fill" />
                Process Batch
              </Button>
            )}

            {isProcessing && !isPaused && (
              <Button 
                onClick={pauseProcessing}
                variant="secondary"
                className="flex-1 gap-2"
              >
                <Pause size={18} weight="fill" />
                Pause
              </Button>
            )}

            {isPaused && (
              <Button 
                onClick={resumeProcessing}
                className="flex-1 gap-2"
              >
                <Play size={18} weight="fill" />
                Resume
              </Button>
            )}
          </div>

          {completedFiles > 0 && (
            <Button 
              onClick={clearCompleted}
              variant="ghost"
              size="sm"
              className="w-full"
            >
              Clear Completed Files
            </Button>
          )}
        </div>

        {totalFiles > 0 && (
          <Alert className="bg-card border-border">
            <AlertDescription className="flex items-center justify-between">
              <span className="text-sm">
                {completedFiles}/{totalFiles} files processed
                {errorFiles > 0 && ` (${errorFiles} errors)`}
              </span>
              <span className="font-mono text-sm font-medium">
                {totalFiles > 0 ? Math.round((completedFiles / totalFiles) * 100) : 0}%
              </span>
            </AlertDescription>
          </Alert>
        )}
      </Card>

      {files.length > 0 && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">File Queue</h3>
              <p className="text-xs text-muted-foreground">{totalFiles} file(s) in queue</p>
            </div>
          </div>

          <ScrollArea className="h-[400px]">
            <div className="space-y-3 pr-4">
              {files.map((fileItem) => (
                <div key={fileItem.id} className="p-4 border border-border rounded-lg space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{fileItem.file.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {(fileItem.file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {fileItem.status === 'pending' && (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                      {fileItem.status === 'processing' && (
                        <Badge variant="default">Processing</Badge>
                      )}
                      {fileItem.status === 'complete' && fileItem.result && (
                        <Badge variant={fileItem.result.flagged ? 'destructive' : 'default'}>
                          <div className="flex items-center gap-1">
                            {fileItem.result.flagged ? (
                              <WarningCircle size={14} weight="fill" />
                            ) : (
                              <CheckCircle size={14} weight="fill" />
                            )}
                            {(fileItem.result.confidence * 100).toFixed(0)}%
                          </div>
                        </Badge>
                      )}
                      {fileItem.status === 'error' && (
                        <Badge variant="destructive">Error</Badge>
                      )}
                      {fileItem.status !== 'processing' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFile(fileItem.id)}
                        >
                          <X size={16} weight="bold" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {fileItem.status === 'processing' && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Processing</span>
                        <span className="font-mono">{fileItem.progress}%</span>
                      </div>
                      <Progress value={fileItem.progress} className="h-1.5" />
                    </div>
                  )}

                  {fileItem.status === 'complete' && fileItem.result && (
                    <div className="pt-2 border-t border-border">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Accent: </span>
                          <span className="font-medium">{fileItem.result.accent}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Commands: </span>
                          <span className="font-mono font-medium">{fileItem.result.commands.length}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Quality: </span>
                          <span className="font-mono font-medium">
                            {(fileItem.result.audioQuality * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {fileItem.error && (
                    <Alert className="border-destructive bg-destructive/10">
                      <AlertDescription className="text-xs">{fileItem.error}</AlertDescription>
                    </Alert>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>
      )}
    </div>
  )
}
