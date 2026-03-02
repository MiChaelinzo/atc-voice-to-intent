import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  Share, 
  ChatCircle, 
  CheckSquareOffset, 
  Flag, 
  Download, 
  SignIn,
  Broadcast
} from '@phosphor-icons/react'
import { ActivityItem, TeamMember } from './CollaborationHub'

interface ActivityFeedProps {
  activityFeed: ActivityItem[]
  teamMembers: TeamMember[]
}

function ActivityFeed({ activityFeed, teamMembers }: ActivityFeedProps) {
  const getActionIcon = (action: ActivityItem['action']) => {
    switch (action) {
      case 'shared_insight':
        return <Share size={16} weight="fill" className="text-accent" />
      case 'commented':
        return <ChatCircle size={16} weight="fill" className="text-primary" />
      case 'reviewed':
        return <CheckSquareOffset size={16} weight="fill" className="text-accent" />
      case 'flagged':
        return <Flag size={16} weight="fill" className="text-warning" />
      case 'exported':
        return <Download size={16} weight="fill" className="text-muted-foreground" />
      case 'joined':
        return <SignIn size={16} weight="fill" className="text-accent" />
    }
  }

  const getActionText = (activity: ActivityItem) => {
    switch (activity.action) {
      case 'shared_insight':
        return (
          <>
            shared insight <span className="font-medium text-foreground">"{activity.target}"</span>
          </>
        )
      case 'commented':
        return activity.target 
          ? <>commented on <span className="font-medium text-foreground">"{activity.target}"</span></>
          : 'added a comment'
      case 'reviewed':
        return 'reviewed a command'
      case 'flagged':
        return 'flagged a command for review'
      case 'exported':
        return 'exported data'
      case 'joined':
        return 'joined the team'
    }
  }

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Broadcast size={20} weight="fill" className="text-accent" />
          Recent Activity
        </CardTitle>
        <CardDescription>
          Real-time updates from your team
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px] pr-4">
          {activityFeed.length === 0 ? (
            <div className="flex items-center justify-center h-full text-center text-muted-foreground py-12">
              <div>
                <Broadcast size={48} weight="thin" className="mx-auto mb-4 opacity-50" />
                <p className="text-sm">No activity yet</p>
                <p className="text-xs mt-1">Team actions will appear here</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {activityFeed.map(activity => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-accent/50 transition-colors"
                >
                  <div className="mt-0.5">
                    {getActionIcon(activity.action)}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Avatar className="h-6 w-6 bg-primary">
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {activity.userName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">
                          <span className="font-medium text-foreground">{activity.userName}</span>
                          {' '}
                          <span className="text-muted-foreground">
                            {getActionText(activity)}
                          </span>
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {getTimeAgo(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default ActivityFeed
