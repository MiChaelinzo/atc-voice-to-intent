import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeSlash, SignIn } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { useKV } from '@github/spark/hooks'

interface LoginFormProps {
  onSuccess: () => void
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [, setCurrentUser] = useKV<any>('atc-current-user', null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password) {
      toast.error('Please fill in all fields')
      return
    }

    setLoading(true)

    setTimeout(async () => {
      const users = await window.spark.kv.get<any[]>('atc-users') || []
      const user = users.find((u: any) => u.email === email.toLowerCase())

      if (!user || user.password !== password) {
        toast.error('Invalid email or password')
        setLoading(false)
        return
      }

      await setCurrentUser({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        loginTime: Date.now()
      })

      toast.success(`Welcome back, ${user.name}!`)
      setLoading(false)
      onSuccess()
    }, 800)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="controller@airlab.sg"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          autoComplete="email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            autoComplete="current-password"
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            tabIndex={-1}
          >
            {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        className="w-full gap-2"
        disabled={loading}
      >
        {loading ? (
          <>Processing...</>
        ) : (
          <>
            <SignIn size={20} weight="bold" />
            Sign In
          </>
        )}
      </Button>

      <div className="text-xs text-center text-muted-foreground">
        Demo credentials: controller@airlab.sg / demo123
      </div>
    </form>
  )
}
