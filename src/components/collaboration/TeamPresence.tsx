import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { UserCircle, Circle } from '@phosphor-icons/react'
import { TeamMember } from './CollaborationHub'

interface TeamPresenceProps {
  teamMembers: TeamMember[]
  currentUser: TeamMember | null
}

function TeamPresence({ teamMembers, currentUser }: TeamPresenceProps) {
  const getStatusColor = (status: TeamMember['status']) => {
    switch (status) {
      case 'online':
        return 'bg-accent'
      case 'away':
        return 'bg-warning'
      case 'offline':
        return 'bg-muted-foreground'
    }
  }

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  const onlineMembers = teamMembers.filter(m => m.status === 'online')
  const awayMembers = teamMembers.filter(m => m.status === 'away')
  const offlineMembers = teamMembers.filter(m => m.status === 'offline')

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Circle size={12} weight="fill" className="text-accent animate-pulse" />
            Online ({onlineMembers.length})
          </CardTitle>
          <CardDescription>Team members currently active</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {onlineMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No team members online
                </p>
              ) : (
                onlineMembers.map(member => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-accent/50 transition-colors"
                  >
                    <div className="relative">
                      <Avatar className="h-10 w-10 bg-primary">
                        <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                          {member.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card ${getStatusColor(member.status)}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm truncate">{member.name}</p>
                        {member.id === currentUser?.id && (
                          <Badge variant="secondary" className="text-xs">You</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{member.role}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {getTimeAgo(member.lastActive)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle size={18} weight="fill" className="text-muted-foreground" />
            Away & Offline ({awayMembers.length + offlineMembers.length})
          </CardTitle>
          <CardDescription>Recently active team members</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {[...awayMembers, ...offlineMembers].length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No other team members
                </p>
              ) : (
                [...awayMembers, ...offlineMembers].map(member => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border opacity-60"
                  >
                    <div className="relative">
                      <Avatar className="h-10 w-10 bg-muted">
                        <AvatarFallback className="bg-muted text-muted-foreground font-medium">
                          {member.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card ${getStatusColor(member.status)}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.role}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {getTimeAgo(member.lastActive)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

export default TeamPresence
