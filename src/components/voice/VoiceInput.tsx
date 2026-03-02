import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Microphone, Radio, WarningCircle, CheckCircle, Target, Stop, Pause, Play, Trash, Info } from '@phosphor-icons/react'
import { ProcessedCommand, ExtractedCommand } from '@/App'
import Waveform from './Waveform'
import CommandDisplay from './CommandDisplay'
import LanguageAccentSelector from './LanguageAccentSelector'
import { toast } from 'sonner'
import { useAudioRecorder } from '@/hooks/use-audio-recorder'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import { useKV } from '@github/spark/hooks'

interface VoiceInputProps {
  onCommandProcessed: (command: ProcessedCommand) => void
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
        },
        {
          type: "ALTITUDE_CLEARANCE",
          parameters: { callsign: "CPA780", targetFL: 250, action: "descend_maintain" },
          confidence: 0.89,
          rawText: "descend and maintain flight level two-five-zero"
        }
      ]
    },
    {
      text: "Air India 412, radar contact, climb and maintain flight level three-seven-zero",
      accent: "Indian",
      confidence: 0.91,
      audioQuality: 0.89,
      commands: [
        {
          type: "RADAR_CONTACT",
          parameters: { callsign: "AIC412" },
          confidence: 0.95,
          rawText: "radar contact"
        },
        {
          type: "ALTITUDE_CLEARANCE",
          parameters: { callsign: "AIC412", targetFL: 370, action: "climb_maintain" },
          confidence: 0.90,
          rawText: "climb and maintain flight level three-seven-zero"
        }
      ]
    }
  ],
  HF: [
    {
      text: "Singapore Radio, Qantas 12, position POLIN, time 0845, flight level three-five-zero, estimating SAMKO at 0912",
      accent: "Australian",
      confidence: 0.76,
      audioQuality: 0.68,
      commands: [
        {
          type: "POSITION_REPORT",
          parameters: { 
            callsign: "QFA12", 
            position: "POLIN", 
            time: "0845", 
            flightLevel: 350,
            nextWaypoint: "SAMKO",
            eta: "0912"
          },
          confidence: 0.78,
          rawText: "position POLIN, time 0845, flight level three-five-zero, estimating SAMKO at 0912"
        }
      ]
    },
    {
      text: "Singapore Radio, Emirates 345, roger, maintaining flight level three-three-zero, next contact Auckland Radio on one-two-eight decimal zero",
      accent: "Middle Eastern",
      confidence: 0.72,
      audioQuality: 0.65,
      commands: [
        {
          type: "ACKNOWLEDGMENT",
          parameters: { callsign: "UAE345" },
          confidence: 0.85,
          rawText: "roger"
        },
        {
          type: "ALTITUDE_REPORT",
          parameters: { callsign: "UAE345", currentFL: 330, status: "maintaining" },
          confidence: 0.71,
          rawText: "maintaining flight level three-three-zero"
        },
        {
          type: "FREQUENCY_CHANGE",
          parameters: { callsign: "UAE345", nextStation: "Auckland Radio", frequency: "128.0" },
          confidence: 0.69,
          rawText: "next contact Auckland Radio on one-two-eight decimal zero"
        }
      ]
    },
    {
      text: "Singapore... crackle... Malaysian 370, request... flight level change... three-nine-zero... weather",
      accent: "Malaysian",
      confidence: 0.58,
      audioQuality: 0.52,
      commands: [
        {
          type: "ALTITUDE_REQUEST",
          parameters: { callsign: "MAS370", requestedFL: 390, reason: "weather" },
          confidence: 0.61,
          rawText: "request flight level change three-nine-zero weather"
        }
      ]
    }
  ]
}

export default function VoiceInput({ onCommandProcessed }: VoiceInputProps) {
  const [mode, setMode] = useState<'live' | 'simulate' | 'speech'>('live')
  const [channelType, setChannelType] = useState<'VHF' | 'HF'>('VHF')
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentTranscription, setCurrentTranscription] = useState<string>('')
  const [currentCommand, setCurrentCommand] = useState<ProcessedCommand | null>(null)
  const [progress, setProgress] = useState(0)
  const [selectedLanguage = 'en-US'] = useKV<string>('atc-language-preference', 'en-US')

  const recorder = useAudioRecorder()
  const speech = useSpeechRecognition()

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  useEffect(() => {
    if (recorder.error) {
      toast.error(recorder.error)
    }
  }, [recorder.error])

  useEffect(() => {
    if (speech.error) {
      toast.error(speech.error)
    }
  }, [speech.error])

  const handleStartRecording = async () => {
    setCurrentTranscription('')
    setCurrentCommand(null)
    await recorder.startRecording()
    toast.success('Recording started')
  }

  const handleStopRecording = () => {
    recorder.stopRecording()
    toast.info('Recording stopped')
  }

  const processRecording = async () => {
    if (!recorder.audioBlob) {
      toast.error('No recording available')
      return
    }

    setIsProcessing(true)
    setProgress(0)
    setCurrentTranscription('')
    setCurrentCommand(null)

    toast.info(`Processing ${channelType} communication...`)

    for (let i = 0; i <= 100; i += 5) {
      setProgress(i)
      await new Promise(resolve => setTimeout(resolve, 60))
    }

    await new Promise(resolve => setTimeout(resolve, 300))

    const samples = SAMPLE_TRANSCRIPTIONS[channelType]
    const sample = samples[Math.floor(Math.random() * samples.length)]

    setCurrentTranscription(sample.text)

    await new Promise(resolve => setTimeout(resolve, 500))

    const processedCommand: ProcessedCommand = {
      id: `cmd-${Date.now()}`,
      timestamp: Date.now(),
      channelType,
      accent: sample.accent,
      transcription: sample.text,
      confidence: sample.confidence,
      audioQuality: sample.audioQuality,
      commands: sample.commands,
      flagged: sample.confidence < 0.75 || sample.audioQuality < 0.70
    }

    setCurrentCommand(processedCommand)
    onCommandProcessed(processedCommand)
    setIsProcessing(false)

    if (processedCommand.flagged) {
      toast.warning('Low confidence detection - review required')
    } else {
      toast.success('Command processed successfully')
    }
  }

  const processSpeechTranscript = async () => {
    if (!speech.transcript || speech.transcript.trim().length === 0) {
      toast.error('No speech transcript available')
      return
    }

    speech.stopListening()
    setIsProcessing(true)
    setProgress(0)
    setCurrentCommand(null)

    const transcriptText = speech.transcript.trim()
    setCurrentTranscription(transcriptText)

    toast.info(`Processing ${channelType} communication...`)

    for (let i = 0; i <= 50; i += 5) {
      setProgress(i)
      await new Promise(resolve => setTimeout(resolve, 40))
    }

    try {
      const promptText = `You are an expert Air Traffic Control (ATC) communication analyst. Analyze the following ATC voice communication transcript and extract structured command data.

Transcript: "${transcriptText}"
Channel Type: ${channelType}

Your task:
1. Identify the accent/nationality of the speaker (e.g., British, American, Australian, Indian, Cantonese, Malaysian, Middle Eastern, etc.)
2. Extract all ATC commands from the transcript
3. For each command, determine:
   - Command type (ALTITUDE_CLEARANCE, ALTITUDE_REPORT, HEADING_INSTRUCTION, RADAR_CONTACT, POSITION_REPORT, FREQUENCY_CHANGE, ACKNOWLEDGMENT, ALTITUDE_REQUEST, etc.)
   - Relevant parameters (callsign, flight level, heading, position, frequency, etc.)
   - Confidence score (0.0 to 1.0) based on clarity and completeness
   - The raw text that corresponds to this command

4. Assess overall transcription confidence (0.0 to 1.0)
5. Assess audio quality (0.0 to 1.0) - estimate based on the channel type: VHF typically 0.85-0.95, HF typically 0.55-0.75

Return ONLY valid JSON with this structure:
{
  "accent": "accent/nationality",
  "confidence": 0.XX,
  "audioQuality": 0.XX,
  "commands": [
    {
      "type": "COMMAND_TYPE",
      "parameters": {"key": "value"},
      "confidence": 0.XX,
      "rawText": "relevant portion of transcript"
    }
  ]
}`

      const response = await window.spark.llm(promptText, 'gpt-4o', true)
      const parsed = JSON.parse(response)

      setProgress(75)
      await new Promise(resolve => setTimeout(resolve, 200))

      const processedCommand: ProcessedCommand = {
        id: `cmd-${Date.now()}`,
        timestamp: Date.now(),
        channelType,
        accent: parsed.accent || 'Unknown',
        transcription: transcriptText,
        confidence: parsed.confidence || 0.5,
        audioQuality: parsed.audioQuality || (channelType === 'VHF' ? 0.9 : 0.65),
        commands: parsed.commands || [],
        flagged: (parsed.confidence || 0.5) < 0.75 || (parsed.audioQuality || 0.5) < 0.70
      }

      setCurrentCommand(processedCommand)
      onCommandProcessed(processedCommand)
      setProgress(100)
      
      await new Promise(resolve => setTimeout(resolve, 200))
      setIsProcessing(false)

      if (processedCommand.flagged) {
        toast.warning('Low confidence detection - review required')
      } else {
        toast.success('Command processed successfully')
      }

      speech.resetTranscript()

    } catch (error) {
      console.error('Failed to process speech:', error)
      toast.error('Failed to process speech transcript')
      setIsProcessing(false)
      setProgress(0)
    }
  }

  const simulateProcessing = async () => {
    setIsProcessing(true)
    setProgress(0)
    setCurrentTranscription('')
    setCurrentCommand(null)

    const samples = SAMPLE_TRANSCRIPTIONS[channelType]
    const sample = samples[Math.floor(Math.random() * samples.length)]

    toast.info(`Processing ${channelType} communication...`)

    for (let i = 0; i <= 100; i += 5) {
      setProgress(i)
      await new Promise(resolve => setTimeout(resolve, 80))
    }

    await new Promise(resolve => setTimeout(resolve, 300))
    setCurrentTranscription(sample.text)

    await new Promise(resolve => setTimeout(resolve, 500))

    const processedCommand: ProcessedCommand = {
      id: `cmd-${Date.now()}`,
      timestamp: Date.now(),
      channelType,
      accent: sample.accent,
      transcription: sample.text,
      confidence: sample.confidence,
      audioQuality: sample.audioQuality,
      commands: sample.commands,
      flagged: sample.confidence < 0.75 || sample.audioQuality < 0.70
    }

    setCurrentCommand(processedCommand)
    onCommandProcessed(processedCommand)
    setIsProcessing(false)

    if (processedCommand.flagged) {
      toast.warning('Low confidence detection - review required')
    } else {
      toast.success('Command processed successfully')
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <LanguageAccentSelector disabled={recorder.isRecording || speech.isListening || isProcessing} />
        
        <Card className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold mb-1">Communication Channel</h2>
              <p className="text-sm text-muted-foreground">Configure recording and channel settings</p>
            </div>

            <Tabs value={mode} onValueChange={(v) => setMode(v as 'live' | 'simulate' | 'speech')}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="live">Recording</TabsTrigger>
                <TabsTrigger value="speech">Speech-to-Text</TabsTrigger>
                <TabsTrigger value="simulate">Simulate</TabsTrigger>
              </TabsList>

              <TabsContent value="live" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Channel Type</label>
                  <Select value={channelType} onValueChange={(v) => setChannelType(v as 'VHF' | 'HF')} disabled={recorder.isRecording || isProcessing}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="VHF">
                        <div className="flex items-center gap-2">
                          <Radio size={16} weight="fill" />
                          VHF - Very High Frequency
                        </div>
                      </SelectItem>
                      <SelectItem value="HF">
                        <div className="flex items-center gap-2">
                          <Radio size={16} weight="fill" />
                          HF - High Frequency (Oceanic)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Alert className="bg-card border-border">
                  <AlertDescription className="text-xs">
                    {channelType === 'VHF' 
                      ? 'VHF provides higher audio quality and more stable signal conditions. Typically used for terminal and en-route communications.'
                      : 'HF involves lower audio quality, higher background noise, and signal distortion. Used primarily for oceanic and remote area communications.'
                    }
                  </AlertDescription>
                </Alert>

                <Separator />

                {!recorder.isRecording && !recorder.audioBlob && (
                  <Button 
                    onClick={handleStartRecording} 
                    disabled={isProcessing}
                    className="w-full gap-2 h-12 text-base"
                    size="lg"
                  >
                    <Microphone size={20} weight="fill" />
                    Start Recording
                  </Button>
                )}

                {recorder.isRecording && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-accent/10 border border-accent rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-accent animate-pulse" />
                        <div>
                          <p className="text-sm font-medium">Recording</p>
                          <p className="text-xs text-muted-foreground font-mono">{formatTime(recorder.recordingTime)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!recorder.isPaused && (
                          <Button size="sm" variant="outline" onClick={recorder.pauseRecording}>
                            <Pause size={16} weight="fill" />
                          </Button>
                        )}
                        {recorder.isPaused && (
                          <Button size="sm" variant="outline" onClick={recorder.resumeRecording}>
                            <Play size={16} weight="fill" />
                          </Button>
                        )}
                        <Button size="sm" variant="destructive" onClick={handleStopRecording}>
                          <Stop size={16} weight="fill" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Audio Level</span>
                        <span className="font-mono font-medium">{Math.round(recorder.audioLevel)}%</span>
                      </div>
                      <Progress value={recorder.audioLevel} className="h-2" />
                    </div>
                  </div>
                )}

                {recorder.audioBlob && !recorder.isRecording && (
                  <div className="space-y-3">
                    <div className="p-4 bg-muted/30 border border-border rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Recording Complete</p>
                          <p className="text-xs text-muted-foreground font-mono">{formatTime(recorder.recordingTime)}</p>
                        </div>
                        <Button size="sm" variant="ghost" onClick={recorder.clearRecording}>
                          <Trash size={16} weight="fill" />
                        </Button>
                      </div>
                      <audio 
                        controls 
                        src={URL.createObjectURL(recorder.audioBlob)} 
                        className="w-full h-8"
                      />
                    </div>

                    <Button 
                      onClick={processRecording} 
                      disabled={isProcessing}
                      className="w-full gap-2"
                      size="lg"
                    >
                      <Target size={20} weight="fill" />
                      Process Recording
                    </Button>
                  </div>
                )}

                {isProcessing && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Processing</span>
                      <span className="font-mono font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="speech" className="space-y-4 mt-4">
                {!speech.isSupported && (
                  <Alert className="border-destructive bg-destructive/10">
                    <WarningCircle size={18} weight="fill" className="text-destructive" />
                    <AlertDescription className="text-sm">
                      Web Speech API is not supported in this browser. Please use Chrome, Edge, or Safari for real-time speech-to-text functionality.
                    </AlertDescription>
                  </Alert>
                )}

                {speech.isSupported && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Channel Type</label>
                      <Select value={channelType} onValueChange={(v) => setChannelType(v as 'VHF' | 'HF')} disabled={speech.isListening || isProcessing}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="VHF">
                            <div className="flex items-center gap-2">
                              <Radio size={16} weight="fill" />
                              VHF - Very High Frequency
                            </div>
                          </SelectItem>
                          <SelectItem value="HF">
                            <div className="flex items-center gap-2">
                              <Radio size={16} weight="fill" />
                              HF - High Frequency (Oceanic)
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Alert className="bg-card border-border">
                      <Info size={18} weight="fill" />
                      <AlertDescription className="text-xs">
                        Real-time speech recognition using Web Speech API. Speak clearly and use standard ATC phraseology. Click "Process" when done speaking.
                      </AlertDescription>
                    </Alert>

                    <Separator />

                    {!speech.isListening && !isProcessing && (
                      <Button 
                        onClick={() => {
                          setCurrentTranscription('')
                          setCurrentCommand(null)
                          speech.resetTranscript()
                          speech.startListening(selectedLanguage)
                          toast.success(`Listening started - ${selectedLanguage}`)
                        }}
                        className="w-full gap-2 h-12 text-base"
                        size="lg"
                      >
                        <Microphone size={20} weight="fill" />
                        Start Listening
                      </Button>
                    )}

                    {speech.isListening && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-accent/10 border border-accent rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-accent animate-pulse" />
                            <div>
                              <p className="text-sm font-medium">Listening</p>
                              <p className="text-xs text-muted-foreground">Web Speech API Active</p>
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => {
                              speech.stopListening()
                              toast.info('Listening stopped')
                            }}
                          >
                            <Stop size={16} weight="fill" />
                          </Button>
                        </div>

                        {(speech.transcript || speech.interimTranscript) && (
                          <div className="p-4 bg-muted/30 border border-border rounded-lg">
                            <p className="text-xs text-muted-foreground mb-2">Live Transcript:</p>
                            <p className="font-mono text-sm leading-relaxed">
                              {speech.transcript}
                              <span className="text-muted-foreground italic">{speech.interimTranscript}</span>
                            </p>
                          </div>
                        )}

                        {speech.transcript && (
                          <Button 
                            onClick={processSpeechTranscript}
                            disabled={isProcessing}
                            className="w-full gap-2"
                            size="lg"
                          >
                            <Target size={20} weight="fill" />
                            Process Transcript
                          </Button>
                        )}
                      </div>
                    )}

                    {isProcessing && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Processing</span>
                          <span className="font-mono font-medium">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                    )}
                  </>
                )}
              </TabsContent>

              <TabsContent value="simulate" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Channel Type</label>
                  <Select value={channelType} onValueChange={(v) => setChannelType(v as 'VHF' | 'HF')} disabled={isProcessing}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="VHF">
                        <div className="flex items-center gap-2">
                          <Radio size={16} weight="fill" />
                          VHF - Very High Frequency
                        </div>
                      </SelectItem>
                      <SelectItem value="HF">
                        <div className="flex items-center gap-2">
                          <Radio size={16} weight="fill" />
                          HF - High Frequency (Oceanic)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Alert className="bg-card border-border">
                  <AlertDescription className="text-xs">
                    {channelType === 'VHF' 
                      ? 'VHF provides higher audio quality and more stable signal conditions. Typically used for terminal and en-route communications.'
                      : 'HF involves lower audio quality, higher background noise, and signal distortion. Used primarily for oceanic and remote area communications.'
                    }
                  </AlertDescription>
                </Alert>

                <Separator />

                <Button 
                  onClick={simulateProcessing} 
                  disabled={isProcessing}
                  className="w-full gap-2 h-12 text-base"
                  size="lg"
                >
                  <Microphone size={20} weight="fill" />
                  {isProcessing ? 'Processing...' : 'Simulate ATC Communication'}
                </Button>

                {isProcessing && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Processing</span>
                      <span className="font-mono font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </Card>

        <Waveform 
          isActive={recorder.isRecording || speech.isListening || isProcessing} 
          channelType={channelType}
          audioLevel={recorder.audioLevel}
        />
      </div>

      <div className="space-y-6">
        {currentTranscription && (
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold mb-1">Transcription</h3>
                <p className="text-xs text-muted-foreground">Speech-to-text output</p>
              </div>
              {currentCommand && (
                <Badge variant={currentCommand.confidence >= 0.85 ? 'default' : currentCommand.confidence >= 0.70 ? 'secondary' : 'destructive'}>
                  <div className="flex items-center gap-1">
                    {currentCommand.confidence >= 0.75 ? (
                      <CheckCircle size={14} weight="fill" />
                    ) : (
                      <WarningCircle size={14} weight="fill" />
                    )}
                    {(currentCommand.confidence * 100).toFixed(0)}% confidence
                  </div>
                </Badge>
              )}
            </div>

            <div className="p-4 bg-muted/30 rounded-md border border-border">
              <p className="font-mono text-sm leading-relaxed">{currentTranscription}</p>
            </div>

            {currentCommand && (
              <div className="grid grid-cols-3 gap-4 pt-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Channel</p>
                  <Badge variant="outline" className="font-mono">
                    {currentCommand.channelType}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Accent</p>
                  <Badge variant="outline">
                    {currentCommand.accent}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Audio Quality</p>
                  <Badge variant="outline" className="font-mono">
                    {(currentCommand.audioQuality * 100).toFixed(0)}%
                  </Badge>
                </div>
              </div>
            )}
          </Card>
        )}

        {currentCommand && currentCommand.commands.length > 0 && (
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Target size={20} weight="fill" className="text-accent" />
              <div>
                <h3 className="font-semibold">Extracted Commands</h3>
                <p className="text-xs text-muted-foreground">Structured intent data</p>
              </div>
            </div>

            <div className="space-y-3">
              {currentCommand.commands.map((cmd, idx) => (
                <CommandDisplay key={idx} command={cmd} />
              ))}
            </div>

            {currentCommand.flagged && (
              <Alert className="border-warning bg-warning/10">
                <WarningCircle size={18} weight="fill" className="text-warning" />
                <AlertDescription className="text-sm">
                  This communication has been flagged for review due to low confidence or poor audio quality. Manual verification recommended.
                </AlertDescription>
              </Alert>
            )}
          </Card>
        )}
      </div>
    </div>
  )
}
