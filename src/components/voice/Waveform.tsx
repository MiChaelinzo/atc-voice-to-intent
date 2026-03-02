import { useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'

interface WaveformProps {
  isActive: boolean
  channelType: 'VHF' | 'HF'
  audioLevel?: number
}

export default function Waveform({ isActive, channelType, audioLevel = 0 }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * devicePixelRatio
      canvas.height = rect.height * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    let phase = 0
    const draw = () => {
      if (!canvas) return
      
      const width = canvas.width / devicePixelRatio
      const height = canvas.height / devicePixelRatio

      ctx.clearRect(0, 0, width, height)

      if (isActive) {
        const centerY = height / 2
        const baseAmplitude = channelType === 'HF' ? 30 : 40
        const amplitude = audioLevel > 0 ? (audioLevel / 100) * baseAmplitude * 1.5 : baseAmplitude
        const frequency = channelType === 'HF' ? 0.03 : 0.02
        const noise = channelType === 'HF' ? 8 : 3

        ctx.strokeStyle = 'oklch(0.75 0.20 140)'
        ctx.lineWidth = 2
        ctx.beginPath()

        for (let x = 0; x < width; x++) {
          const y = centerY + 
            Math.sin((x + phase) * frequency) * amplitude +
            Math.sin((x + phase) * frequency * 3) * (amplitude * 0.3) +
            (Math.random() - 0.5) * noise
          
          if (x === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }

        ctx.stroke()

        ctx.strokeStyle = 'oklch(0.75 0.20 140 / 0.3)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, centerY)
        ctx.lineTo(width, centerY)
        ctx.stroke()

        phase += 2
      } else {
        const centerY = height / 2
        ctx.strokeStyle = 'oklch(0.35 0.10 240)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, centerY)
        ctx.lineTo(width, centerY)
        ctx.stroke()
      }

      animationRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isActive, channelType, audioLevel])

  return (
    <Card className={`p-6 waveform-container ${isActive ? 'processing-glow' : ''}`}>
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold mb-1">Audio Waveform</h3>
          <p className="text-xs text-muted-foreground">Real-time signal visualization</p>
        </div>
        <canvas 
          ref={canvasRef} 
          className="w-full h-32 rounded-md"
        />
      </div>
    </Card>
  )
}
