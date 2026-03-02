import { useEffect, useRef } from 'react'

export default function AerospaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const stars: { x: number; y: number; size: number; opacity: number; speed: number }[] = []
    const starCount = 100

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.2,
        opacity: Math.random() * 0.4 + 0.1,
        speed: Math.random() * 0.1 + 0.02
      })
    }

    const radarSweepAngle = { current: 0 }
    const gridSize = 50
    const pulses: { x: number; y: number; radius: number; maxRadius: number; opacity: number }[] = []

    const addPulse = () => {
      if (Math.random() > 0.99) {
        pulses.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: 0,
          maxRadius: Math.random() * 80 + 40,
          opacity: 0.3
        })
      }
    }

    const drawRadarGrid = () => {
      ctx.strokeStyle = 'rgba(115, 230, 190, 0.04)'
      ctx.lineWidth = 0.5

      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, canvas.height)
        ctx.stroke()
      }

      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(canvas.width, y)
        ctx.stroke()
      }
    }

    const drawRadarSweep = () => {
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const radius = Math.max(canvas.width, canvas.height) * 1.5

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius)
      gradient.addColorStop(0, 'rgba(115, 230, 190, 0.06)')
      gradient.addColorStop(0.3, 'rgba(115, 230, 190, 0.03)')
      gradient.addColorStop(1, 'rgba(115, 230, 190, 0)')

      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.rotate(radarSweepAngle.current)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, radius, 0, Math.PI / 6)
      ctx.closePath()
      ctx.fillStyle = gradient
      ctx.fill()
      ctx.restore()

      radarSweepAngle.current += 0.003
    }

    const drawStars = () => {
      stars.forEach((star) => {
        star.y += star.speed
        if (star.y > canvas.height) {
          star.y = 0
          star.x = Math.random() * canvas.width
        }

        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`
        ctx.fill()
      })
    }

    const drawPulses = () => {
      pulses.forEach((pulse, index) => {
        pulse.radius += 1.5
        pulse.opacity -= 0.008

        if (pulse.opacity <= 0 || pulse.radius >= pulse.maxRadius) {
          pulses.splice(index, 1)
          return
        }

        ctx.beginPath()
        ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(115, 230, 190, ${pulse.opacity})`
        ctx.lineWidth = 1
        ctx.stroke()
      })
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(31, 38, 57, 0.1)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      drawRadarGrid()
      drawStars()
      drawRadarSweep()
      addPulse()
      drawPulses()

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.4 }}
    />
  )
}
