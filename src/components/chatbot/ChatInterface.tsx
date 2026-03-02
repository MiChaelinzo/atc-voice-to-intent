import { useState, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  PaperPlaneTilt, 
  Microphone, 
  Stop, 
  Paperclip, 
  Image as ImageIcon, 
  FilmStrip, 
  File, 
  X,
  SpinnerGap,
  Robot,
  User as UserIcon,
  Waveform,
  Pause,
  Play,
  Globe
} from '@phosphor-icons/react'
import { useKV } from '@github/spark/hooks'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import { SUPPORTED_LANGUAGES } from '@/components/voice/LanguageAccentSelector'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  attachments?: ChatAttachment[]
  isProcessing?: boolean
}

export interface ChatAttachment {
  id: string
  type: 'image' | 'video' | 'file'
  name: string
  size: number
  url: string
  mimeType: string
}

export default function ChatInterface() {
  const [messages = [], setMessages] = useKV<ChatMessage[]>('chatbot-messages', [])
  const [input, setInput] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [attachments, setAttachments] = useState<ChatAttachment[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [voiceMode, setVoiceMode] = useState<'recording' | 'transcribing' | null>(null)
  const [selectedLanguage = 'en-US'] = useKV<string>('atc-language-preference', 'en-US')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const {
    isListening,
    transcript,
    interimTranscript,
    confidence,
    isSupported,
    error: speechError,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechRecognition()

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  useEffect(() => {
    if (transcript && voiceMode === 'transcribing') {
      setInput(transcript + (interimTranscript ? ' ' + interimTranscript : ''))
    }
  }, [transcript, interimTranscript, voiceMode])

  useEffect(() => {
    if (speechError) {
      toast.error(speechError)
    }
  }, [speechError])

  const handleSend = async () => {
    if (!input.trim() && attachments.length === 0) return

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
      attachments: attachments.length > 0 ? [...attachments] : undefined
    }

    setMessages((current = []) => [...current, userMessage])
    setInput('')
    setAttachments([])

    const processingMessage: ChatMessage = {
      id: `msg-${Date.now()}-processing`,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isProcessing: true
    }

    setMessages((current = []) => [...current, processingMessage])

    try {
      const userInput = input.trim()
      let promptText = `You are an expert ATC (Air Traffic Control) assistant with deep knowledge of aviation communications, ICAO phraseology, command structures, and flight operations. The user has sent the following message: ${userInput}`

      if (attachments.length > 0) {
        const attachmentInfo = attachments.map(a => `${a.type}: ${a.name} (${(a.size / 1024).toFixed(2)} KB)`).join(', ')
        promptText = `You are an expert ATC (Air Traffic Control) assistant with deep knowledge of aviation communications, ICAO phraseology, command structures, and flight operations. The user has sent the following message: ${userInput}

They have also attached files: ${attachmentInfo}

Acknowledge the attachments and provide relevant assistance based on their message and the file types they've shared.`
      }

      const prompt = window.spark.llmPrompt([promptText], userInput)
      const response = await window.spark.llm(prompt, 'gpt-4o')

      setMessages((current) => {
        if (!current) return [{ ...processingMessage, content: response, isProcessing: false }]
        const updated = current.map(msg => 
          msg.id === processingMessage.id 
            ? { ...msg, content: response, isProcessing: false }
            : msg
        )
        return updated
      })
    } catch (error) {
      toast.error('Failed to get response from assistant')
      setMessages((current) => (current || []).filter(msg => msg.id !== processingMessage.id))
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const startVoiceTranscription = () => {
    if (!isSupported) {
      toast.error('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.')
      return
    }

    resetTranscript()
    setInput('')
    setVoiceMode('transcribing')
    startListening(selectedLanguage)
    toast.info(`Listening in ${selectedLanguage}...`)
  }

  const stopVoiceTranscription = () => {
    stopListening()
    setVoiceMode(null)
    
    if (transcript.trim()) {
      toast.success(`Transcribed ${transcript.trim().split(' ').length} words`)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach(track => track.stop())
        
        toast.success('Voice message recorded')
        
        try {
          const reader = new FileReader()
          reader.onload = () => {
            const audioUrl = reader.result as string
            const attachment: ChatAttachment = {
              id: `audio-${Date.now()}`,
              type: 'file',
              name: `voice-message-${Date.now()}.webm`,
              size: audioBlob.size,
              url: audioUrl,
              mimeType: 'audio/webm'
            }
            setAttachments(prev => [...prev, attachment])
          }
          reader.readAsDataURL(audioBlob)
        } catch (error) {
          toast.error('Failed to process audio recording')
        }
      }

      mediaRecorder.start()
      setIsRecording(true)
      setVoiceMode('recording')
      toast.info('Recording audio...')
    } catch (error) {
      toast.error('Failed to access microphone')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      setVoiceMode(null)
    }
  }

  const toggleVoiceInput = () => {
    if (voiceMode === 'transcribing') {
      stopVoiceTranscription()
    } else if (voiceMode === null) {
      startVoiceTranscription()
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`File ${file.name} is too large (max 10MB)`)
        continue
      }

      try {
        const reader = new FileReader()
        
        reader.onprogress = (event) => {
          if (event.lengthComputable) {
            const progress = ((i + event.loaded / event.total) / files.length) * 100
            setUploadProgress(progress)
          }
        }

        reader.onload = () => {
          const fileUrl = reader.result as string
          let type: 'image' | 'video' | 'file' = 'file'
          
          if (file.type.startsWith('image/')) {
            type = 'image'
          } else if (file.type.startsWith('video/')) {
            type = 'video'
          }

          const attachment: ChatAttachment = {
            id: `file-${Date.now()}-${i}`,
            type,
            name: file.name,
            size: file.size,
            url: fileUrl,
            mimeType: file.type
          }

          setAttachments(prev => [...prev, attachment])
        }

        reader.readAsDataURL(file)
      } catch (error) {
        toast.error(`Failed to upload ${file.name}`)
      }
    }

    setIsUploading(false)
    setUploadProgress(0)
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }

  const clearChat = () => {
    setMessages([])
    toast.success('Chat cleared')
  }

  const currentLanguageInfo = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-h-[800px]">
      <Card className="flex-1 flex flex-col overflow-hidden aerospace-card">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-accent/20">
              <Robot size={24} weight="fill" className="text-accent" />
            </div>
            <div>
              <h3 className="font-semibold">ATC Assistant</h3>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Ask me anything about ATC operations</span>
                {currentLanguageInfo && (
                  <>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Globe size={12} weight="fill" />
                      <span>{currentLanguageInfo.name}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearChat}
            disabled={messages.length === 0}
          >
            Clear Chat
          </Button>
        </div>

        <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                <Robot size={64} weight="fill" className="text-muted-foreground/30 mb-4" />
                <h4 className="text-lg font-semibold text-muted-foreground mb-2">
                  Start a conversation
                </h4>
                <p className="text-sm text-muted-foreground max-w-md">
                  Ask questions about ATC procedures, command structures, ICAO phraseology, or get help analyzing voice communications. Use speech-to-text for real-time transcription, record audio messages, or upload files, images, and videos.
                </p>
              </div>
            )}
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role === 'assistant' && (
                  <div className="flex items-start justify-center w-8 h-8 rounded-full bg-accent/20 flex-shrink-0 mt-1">
                    <Robot size={20} weight="fill" className="text-accent mt-1" />
                  </div>
                )}
                
                <div
                  className={cn(
                    'max-w-[80%] rounded-lg p-4',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card border border-border'
                  )}
                >
                  {message.isProcessing ? (
                    <div className="flex items-center gap-2">
                      <SpinnerGap size={20} className="animate-spin text-accent" />
                      <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                  ) : (
                    <>
                      {message.content && (
                        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                      )}
                      
                      {message.attachments && message.attachments.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {message.attachments.map((attachment) => (
                            <div
                              key={attachment.id}
                              className="rounded-md overflow-hidden bg-background/50 border border-border"
                            >
                              {attachment.type === 'image' && (
                                <img
                                  src={attachment.url}
                                  alt={attachment.name}
                                  className="w-full max-h-64 object-cover"
                                />
                              )}
                              {attachment.type === 'video' && (
                                <video
                                  src={attachment.url}
                                  controls
                                  className="w-full max-h-64"
                                >
                                  Your browser does not support video playback.
                                </video>
                              )}
                              <div className="p-2 flex items-center gap-2">
                                {attachment.type === 'file' && (
                                  <File size={16} className="text-muted-foreground" />
                                )}
                                <span className="text-xs font-mono flex-1 truncate">
                                  {attachment.name}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {(attachment.size / 1024).toFixed(2)} KB
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground opacity-70">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </>
                  )}
                </div>
                
                {message.role === 'user' && (
                  <div className="flex items-start justify-center w-8 h-8 rounded-full bg-secondary flex-shrink-0 mt-1">
                    <UserIcon size={20} weight="fill" className="text-secondary-foreground mt-1" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="border-t border-border p-4 space-y-3">
          {voiceMode === 'transcribing' && (
            <div className="bg-accent/10 border border-accent/30 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Waveform size={18} weight="fill" className="text-accent animate-pulse" />
                <span className="text-sm font-medium text-accent">Listening...</span>
                <Badge variant="outline" className="ml-auto text-xs">
                  {confidence > 0 ? `${Math.round(confidence * 100)}% confidence` : 'Waiting for speech'}
                </Badge>
              </div>
              {(transcript || interimTranscript) && (
                <div className="text-sm text-muted-foreground">
                  <span className="font-medium">{transcript}</span>
                  <span className="opacity-60 italic">{interimTranscript}</span>
                </div>
              )}
            </div>
          )}

          {isRecording && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                <span className="text-sm font-medium text-destructive">Recording audio message...</span>
              </div>
            </div>
          )}

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((attachment) => (
                <Badge
                  key={attachment.id}
                  variant="secondary"
                  className="flex items-center gap-2 pr-1 py-1"
                >
                  {attachment.type === 'image' && <ImageIcon size={14} />}
                  {attachment.type === 'video' && <FilmStrip size={14} />}
                  {attachment.type === 'file' && <File size={14} />}
                  <span className="text-xs truncate max-w-[100px]">
                    {attachment.name}
                  </span>
                  <button
                    onClick={() => removeAttachment(attachment.id)}
                    className="ml-1 hover:bg-background rounded-full p-0.5"
                  >
                    <X size={12} />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {isUploading && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Uploading files...</span>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
              <Progress value={uploadProgress} className="h-1" />
            </div>
          )}

          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*,.pdf,.doc,.docx,.txt,.json,.csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isRecording}
            >
              <Paperclip size={20} />
            </Button>

            <div className="flex gap-2">
              <Button
                variant={voiceMode === 'transcribing' ? 'default' : 'outline'}
                size="icon"
                onClick={toggleVoiceInput}
                disabled={isUploading || isRecording}
                className={cn(
                  voiceMode === 'transcribing' && 'animate-pulse bg-accent text-accent-foreground'
                )}
                title="Speech-to-text transcription"
              >
                {voiceMode === 'transcribing' ? <Waveform size={20} weight="fill" className="animate-pulse" /> : <Microphone size={20} />}
              </Button>

              <Button
                variant={isRecording ? 'destructive' : 'outline'}
                size="icon"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isUploading || voiceMode === 'transcribing'}
                title="Record audio message"
              >
                {isRecording ? <Stop size={20} weight="fill" /> : <Microphone size={20} weight="fill" />}
              </Button>
            </div>

            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about ATC procedures, commands, or analysis..."
              className="flex-1 min-h-[44px] max-h-[120px] resize-none"
              disabled={isUploading || isRecording}
              rows={1}
            />

            <Button
              onClick={handleSend}
              disabled={(!input.trim() && attachments.length === 0) || isUploading || isRecording}
              size="icon"
              className="flex-shrink-0"
            >
              <PaperPlaneTilt size={20} weight="fill" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Press Enter to send, Shift+Enter for new line • <Waveform size={12} weight="fill" className="inline" /> for speech-to-text • <Microphone size={12} weight="fill" className="inline" /> for audio recording • Max 10MB per file
          </p>
        </div>
      </Card>
    </div>
  )
}
