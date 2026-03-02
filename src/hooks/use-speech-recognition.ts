import { useState, useRef, useEffect, useCallback } from 'react'

export interface SpeechRecognitionResult {
  transcript: string
  confidence: number
  isFinal: boolean
}

export interface UseSpeechRecognitionReturn {
  isListening: boolean
  transcript: string
  interimTranscript: string
  confidence: number
  isSupported: boolean
  error: string | null
  currentLanguage: string
  startListening: (language?: string) => void
  stopListening: () => void
  resetTranscript: () => void
  setLanguage: (language: string) => void
}

interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string
        confidence: number
      }
      isFinal: boolean
    }
    length: number
  }
  resultIndex: number
}

interface SpeechRecognitionErrorEvent {
  error: string
  message: string
}

interface ISpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onstart: (() => void) | null
  onend: (() => void) | null
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition
    webkitSpeechRecognition: new () => ISpeechRecognition
  }
}

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [confidence, setConfidence] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)
  const [currentLanguage, setCurrentLanguage] = useState('en-US')

  const recognitionRef = useRef<ISpeechRecognition | null>(null)

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (SpeechRecognition) {
      setIsSupported(true)
      const recognition = new SpeechRecognition()
      
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = currentLanguage
      recognition.maxAlternatives = 1

      recognition.onstart = () => {
        setIsListening(true)
        setError(null)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = ''
        let interimText = ''
        let latestConfidence = 0

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          const transcriptPiece = result[0].transcript

          if (result.isFinal) {
            finalTranscript += transcriptPiece + ' '
            latestConfidence = result[0].confidence
          } else {
            interimText += transcriptPiece
          }
        }

        if (finalTranscript) {
          setTranscript(prev => prev + finalTranscript)
          setConfidence(latestConfidence)
        }

        setInterimTranscript(interimText)
      }

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        let errorMessage = 'Speech recognition error'
        
        switch (event.error) {
          case 'no-speech':
            errorMessage = 'No speech detected. Please try again.'
            break
          case 'audio-capture':
            errorMessage = 'Microphone not accessible. Please check permissions.'
            break
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please grant permission.'
            break
          case 'network':
            errorMessage = 'Network error. Speech recognition requires internet connection.'
            break
          case 'aborted':
            errorMessage = 'Speech recognition aborted.'
            break
          default:
            errorMessage = event.message || `Speech recognition error: ${event.error}`
        }
        
        setError(errorMessage)
        setIsListening(false)
      }

      recognitionRef.current = recognition
    } else {
      setIsSupported(false)
      setError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.')
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
    }
  }, [currentLanguage])

  const startListening = useCallback((language?: string) => {
    if (!recognitionRef.current) {
      setError('Speech recognition not initialized')
      return
    }

    if (language && language !== currentLanguage) {
      recognitionRef.current.lang = language
      setCurrentLanguage(language)
    }

    try {
      setError(null)
      recognitionRef.current.start()
    } catch (err) {
      if (err instanceof Error && err.message.includes('already started')) {
        setError('Speech recognition is already running')
      } else {
        setError('Failed to start speech recognition')
      }
    }
  }, [currentLanguage])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }, [isListening])

  const resetTranscript = useCallback(() => {
    setTranscript('')
    setInterimTranscript('')
    setConfidence(0)
    setError(null)
  }, [])

  const setLanguage = useCallback((language: string) => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = language
      setCurrentLanguage(language)
    }
  }, [])

  return {
    isListening,
    transcript,
    interimTranscript,
    confidence,
    isSupported,
    error,
    currentLanguage,
    startListening,
    stopListening,
    resetTranscript,
    setLanguage
  }
}
