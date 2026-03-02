import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Eye, EyeSlash } from '@phosphor-icons/react'
import AerospaceBackground from '@/components/background/AerospaceBackground'
import MouseTrail from '@/components/background/MouseTrail'

export default function ThemeController() {
  const [effectsEnabled, setEffectsEnabled] = useState(true)

  return (
    <>
      {effectsEnabled && (
        <>
          <AerospaceBackground />
          <MouseTrail />
        </>
      )}
      
      <Button
        variant="outline"
        size="icon"
        className="fixed bottom-6 right-6 z-[100] bg-card/80 backdrop-blur-sm border-accent/30 hover:bg-card hover:border-accent/60 transition-all"
        onClick={() => setEffectsEnabled(!effectsEnabled)}
        title={effectsEnabled ? 'Disable visual effects' : 'Enable visual effects'}
      >
        {effectsEnabled ? (
          <Eye size={20} weight="fill" className="text-accent" />
        ) : (
          <EyeSlash size={20} weight="fill" className="text-muted-foreground" />
        )}
      </Button>
    </>
  )
}
