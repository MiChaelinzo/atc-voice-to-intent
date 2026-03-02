import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Users, ChatCircle, Share, Broadcast, UserCircle } from '@phosphor-icons/react'
import { useKV } from '@github/spark/hooks'
import TeamPresence from './TeamPresence'
import SharedInsights from './SharedInsights'
import TeamChat from './TeamChat'
import ActivityFeed from './ActivityFeed'
import { ProcessedCommand } from '@/App'

interface CollaborationHubProps {
  commandHistory: ProcessedCommand[]
}

export interface TeamMember {
  id: string
  name: string
  role: string
  status: 'online' | 'away' | 'offline'
  lastActive: number
}

export interface SharedInsight {
  id: string
  authorId: string
  authorName: string
  commandId: string
  title: string
  description: string
  category: 'observation' | 'issue' | 'recommendation' | 'question'
  timestamp: number
  comments: InsightComment[]
  upvotes: string[]
}

export interface InsightComment {
  id: string
  authorId: string
  authorName: string
  text: string
  timestamp: number
}

export interface ActivityItem {
  id: string
  userId: string
  userName: string
  action: 'shared_insight' | 'commented' | 'reviewed' | 'flagged' | 'exported' | 'joined'
  target?: string
  timestamp: number
}

function CollaborationHub({ commandHistory }: CollaborationHubProps) {
  const [activeTab, setActiveTab] = useState('presence')
  const [teamMembers = [], setTeamMembers] = useKV<TeamMember[]>('collab-team-members', [])
  const [currentUser, setCurrentUser] = useState<TeamMember | null>(null)
  const [sharedInsights = [], setSharedInsights] = useKV<SharedInsight[]>('collab-shared-insights', [])
  const [activityFeed = [], setActivityFeed] = useKV<ActivityItem[]>('collab-activity-feed', [])

  useEffect(() => {
    const initializeUser = async () => {
      try {
        const user = await window.spark.user()
        if (!user) return
        
        const existingMember = teamMembers.find(m => m.id === String(user.id))
        
        if (!existingMember) {
          const newMember: TeamMember = {
            id: String(user.id),
            name: user.login,
            role: user.isOwner ? 'Lead Analyst' : 'Analyst',
            status: 'online',
            lastActive: Date.now()
          }
          
          setTeamMembers(current => [...(current || []), newMember])
          setCurrentUser(newMember)
          
          const activity: ActivityItem = {
            id: `activity-${Date.now()}`,
            userId: String(user.id),
            userName: user.login,
            action: 'joined' as const,
            timestamp: Date.now()
          }
          
          setActivityFeed(current => [activity, ...(current || [])].slice(0, 100))
        } else {
          setCurrentUser(existingMember)
          setTeamMembers(current => 
            (current || []).map(m => 
              m.id === String(user.id)
                ? { ...m, status: 'online' as const, lastActive: Date.now() }
                : m
            )
          )
        }
      } catch (error) {
        console.error('Failed to initialize user:', error)
      }
    }

    initializeUser()

    const intervalId = setInterval(() => {
      if (currentUser) {
        setTeamMembers(current =>
          (current || []).map(m =>
            m.id === currentUser.id
              ? { ...m, lastActive: Date.now() }
              : m
          )
        )
      }
    }, 30000)

    return () => clearInterval(intervalId)
  }, [])

  const addActivity = (action: ActivityItem['action'], target?: string) => {
    if (!currentUser) return
    
    const activity: ActivityItem = {
      id: `activity-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      action,
      target,
      timestamp: Date.now()
    }
    
    setActivityFeed(current => [activity, ...(current || [])].slice(0, 100))
  }

  const onlineCount = teamMembers?.filter(m => m.status === 'online').length || 0
  const totalInsights = sharedInsights?.length || 0
  const recentActivity = (activityFeed || []).slice(0, 10)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users size={28} weight="bold" className="text-accent" />
            Collaboration Hub
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Share insights and collaborate with your team in real-time
          </p>
        </div>
        <div className="flex gap-3">
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="text-sm font-medium">{onlineCount} Online</span>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <Share size={16} weight="fill" className="text-accent" />
              <span className="text-sm font-medium">{totalInsights} Insights</span>
            </div>
          </Card>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full max-w-2xl grid-cols-4 bg-card">
          <TabsTrigger value="presence" className="gap-2">
            <UserCircle size={18} weight="fill" />
            Team
          </TabsTrigger>
          <TabsTrigger value="insights" className="gap-2">
            <Share size={18} weight="fill" />
            Insights
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2">
            <ChatCircle size={18} weight="fill" />
            Chat
          </TabsTrigger>
          <TabsTrigger value="activity" className="gap-2">
            <Broadcast size={18} weight="fill" />
            Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="presence" className="space-y-4">
          <TeamPresence 
            teamMembers={teamMembers || []}
            currentUser={currentUser}
          />
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <SharedInsights
            sharedInsights={sharedInsights}
            setSharedInsights={setSharedInsights}
            commandHistory={commandHistory}
            currentUser={currentUser}
            onActivity={addActivity}
          />
        </TabsContent>

        <TabsContent value="chat" className="space-y-4">
          <TeamChat
            currentUser={currentUser}
            onActivity={addActivity}
          />
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <ActivityFeed
            activityFeed={recentActivity}
            teamMembers={teamMembers}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default CollaborationHub
