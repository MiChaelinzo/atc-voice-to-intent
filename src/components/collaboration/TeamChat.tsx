import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { PaperPlaneRight, ChatCircle } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { useKV } from '@github/spark/hooks'
import { TeamMember } from './CollaborationHub'

interface TeamChatProps {
  currentUser: TeamMember | null
  onActivity: (action: 'commented', target?: string) => void
}

interface ChatMessage {
  id: string
  userId: string
  userName: string
  text: string
  timestamp: number
}

function TeamChat({ currentUser, onActivity }: TeamChatProps) {
  const [message, setMessage] = useState('')
  const [chatMessages = [], setChatMessages] = useKV<ChatMessage[]>('collab-chat-messages', [])

  const handleSendMessage = () => {
    if (!currentUser || !message.trim()) return

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      text: message.trim(),
      timestamp: Date.now()
    }

    setChatMessages(current => [...(current || []), newMessage].slice(-100))
    onActivity('commented', 'team chat')
    setMessage('')
  }

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  return (
    <Card className="h-[700px] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChatCircle size={20} weight="fill" className="text-accent" />
          Team Chat
        </CardTitle>
        <CardDescription>
          Discuss findings and coordinate with your team
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0 gap-4">
        <ScrollArea className="flex-1 pr-4">
          {chatMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <ChatCircle size={48} weight="thin" className="mx-auto mb-4 opacity-50" />
                <p className="text-sm">No messages yet</p>
                <p className="text-xs mt-1">Start the conversation</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {chatMessages.map(msg => {
                const isCurrentUser = msg.userId === currentUser?.id
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : ''}`}
                  >
                    <Avatar className="h-8 w-8 bg-primary flex-shrink-0">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {msg.userName.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`flex-1 space-y-1 ${isCurrentUser ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div className={`flex items-center gap-2 text-xs text-muted-foreground ${isCurrentUser ? 'flex-row-reverse' : ''}`}>
                        <span className="font-medium text-foreground">{msg.userName}</span>
                        <span>•</span>
                        <span>{getTimeAgo(msg.timestamp)}</span>
                      </div>
                      <div className={`rounded-lg px-4 py-2 max-w-[80%] ${
                        isCurrentUser 
                          ? 'bg-accent text-accent-foreground' 
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        <p className="text-sm whitespace-pre-wrap break-words">{msg.text}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>

        <div className="flex gap-2 pt-4 border-t border-border">
          <Input
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSendMessage()
              }
            }}
            disabled={!currentUser}
          />
          <Button 
            onClick={handleSendMessage}
            disabled={!currentUser || !message.trim()}
            className="gap-2"
          >
            <PaperPlaneRight size={18} weight="fill" />
            Send
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default TeamChat
