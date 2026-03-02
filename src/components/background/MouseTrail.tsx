import { useEffect, useRef } from 'react'

interface TrailPoint {
  x: number
  y: number
  life: number
  vx: number
  vy: number
}

export default function MouseTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mousePos = useRef({ x: 0, y: 0 })
  const prevMousePos = useRef({ x: 0, y: 0 })
  const trailPoints = useRef<TrailPoint[]>([])
  const isMouseMoving = useRef(false)
  const lastMoveTime = useRef(Date.now())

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

    const handleMouseMove = (e: MouseEvent) => {
      prevMousePos.current = { ...mousePos.current }
      mousePos.current = { x: e.clientX, y: e.clientY }
      isMouseMoving.current = true
      lastMoveTime.current = Date.now()

      const dx = mousePos.current.x - prevMousePos.current.x
      const dy = mousePos.current.y - prevMousePos.current.y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance > 5) {
        const numParticles = Math.min(Math.floor(distance / 15), 2)
        
        for (let i = 0; i < numParticles; i++) {
          const ratio = i / numParticles
          const x = prevMousePos.current.x + dx * ratio
          const y = prevMousePos.current.y + dy * ratio
          
          trailPoints.current.push({
            x,
            y,
            life: 1,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3 - 0.1
          })
        }
      }

      if (trailPoints.current.length > 150) {
        trailPoints.current = trailPoints.current.slice(-150)
      }
    }

    window.addEventListener('mousemove', handleMouseMove)

    const animate = () => {
      if (Date.now() - lastMoveTime.current > 100) {
        isMouseMoving.current = false
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      trailPoints.current = trailPoints.current.filter((point) => {
        point.life -= 0.02
        point.x += point.vx
        point.y += point.vy
        point.vy += 0.015

        return point.life > 0
      })

      if (trailPoints.current.length > 1) {
        const gradient = ctx.createLinearGradient(
          trailPoints.current[trailPoints.current.length - 1].x,
          trailPoints.current[trailPoints.current.length - 1].y,
          trailPoints.current[0].x,
          trailPoints.current[0].y
        )
        gradient.addColorStop(0, 'rgba(115, 230, 190, 0.25)')
        gradient.addColorStop(0.5, 'rgba(115, 230, 190, 0.12)')
        gradient.addColorStop(1, 'rgba(115, 230, 190, 0)')

        ctx.strokeStyle = gradient
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.shadowBlur = 5
        ctx.shadowColor = 'rgba(115, 230, 190, 0.2)'

        ctx.beginPath()
        ctx.moveTo(trailPoints.current[0].x, trailPoints.current[0].y)

        for (let i = 1; i < trailPoints.current.length - 1; i++) {
          const point = trailPoints.current[i]
          const nextPoint = trailPoints.current[i + 1]
          const midX = (point.x + nextPoint.x) / 2
          const midY = (point.y + nextPoint.y) / 2
          ctx.quadraticCurveTo(point.x, point.y, midX, midY)
        }

        if (trailPoints.current.length > 1) {
          const lastPoint = trailPoints.current[trailPoints.current.length - 1]
          ctx.lineTo(lastPoint.x, lastPoint.y)
        }

        ctx.stroke()
      }

      trailPoints.current.forEach((point, index) => {
        const size = 1 + (index / trailPoints.current.length) * 1.5
        const alpha = point.life * 0.3

        ctx.beginPath()
        ctx.arc(point.x, point.y, size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(115, 230, 190, ${alpha})`
        ctx.shadowBlur = 3
        ctx.shadowColor = 'rgba(115, 230, 190, 0.3)'
        ctx.fill()
      })

      if (isMouseMoving.current) {
        const glowSize = 12
        const glowGradient = ctx.createRadialGradient(
          mousePos.current.x,
          mousePos.current.y,
          0,
          mousePos.current.x,
          mousePos.current.y,
          glowSize
        )
        glowGradient.addColorStop(0, 'rgba(115, 230, 190, 0.15)')
        glowGradient.addColorStop(0.5, 'rgba(115, 230, 190, 0.08)')
        glowGradient.addColorStop(1, 'rgba(115, 230, 190, 0)')

        ctx.beginPath()
        ctx.arc(mousePos.current.x, mousePos.current.y, glowSize, 0, Math.PI * 2)
        ctx.fillStyle = glowGradient
        ctx.fill()
      }

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ mixBlendMode: 'screen' }}
    />
  )
}
