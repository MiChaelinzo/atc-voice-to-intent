import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Plus, ThumbsUp, ChatCircle, Eye, ArrowUp, Question, Lightbulb, WarningCircle } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { SharedInsight, InsightComment, TeamMember } from './CollaborationHub'
import { ProcessedCommand } from '@/App'

interface SharedInsightsProps {
  sharedInsights: SharedInsight[]
  setSharedInsights: (insights: SharedInsight[] | ((old?: SharedInsight[]) => SharedInsight[])) => void
  commandHistory: ProcessedCommand[]
  currentUser: TeamMember | null
  onActivity: (action: 'shared_insight' | 'commented', target?: string) => void
}

function SharedInsights({ 
  sharedInsights, 
  setSharedInsights, 
  commandHistory,
  currentUser,
  onActivity
}: SharedInsightsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [newInsight, setNewInsight] = useState({
    title: '',
    description: '',
    category: 'observation' as SharedInsight['category'],
    commandId: ''
  })
  const [commentText, setCommentText] = useState<Record<string, string>>({})

  const handleCreateInsight = () => {
    if (!currentUser || !newInsight.title || !newInsight.description) {
      toast.error('Please fill in all fields')
      return
    }

    const insight: SharedInsight = {
      id: `insight-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      commandId: newInsight.commandId,
      title: newInsight.title,
      description: newInsight.description,
      category: newInsight.category,
      timestamp: Date.now(),
      comments: [],
      upvotes: []
    }

    setSharedInsights(current => [insight, ...(current || [])].slice(0, 100))
    onActivity('shared_insight', newInsight.title)
    toast.success('Insight shared with team')
    
    setNewInsight({
      title: '',
      description: '',
      category: 'observation',
      commandId: ''
    })
    setIsDialogOpen(false)
  }

  const handleAddComment = (insightId: string) => {
    if (!currentUser || !commentText[insightId]?.trim()) return

    const comment: InsightComment = {
      id: `comment-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      text: commentText[insightId].trim(),
      timestamp: Date.now()
    }

    setSharedInsights(current =>
      (current || []).map(insight =>
        insight.id === insightId
          ? { ...insight, comments: [...insight.comments, comment] }
          : insight
      )
    )

    const insight = sharedInsights.find(i => i.id === insightId)
    onActivity('commented', insight?.title)
    toast.success('Comment added')
    setCommentText(prev => ({ ...prev, [insightId]: '' }))
  }

  const handleUpvote = (insightId: string) => {
    if (!currentUser) return

    setSharedInsights(current =>
      (current || []).map(insight => {
        if (insight.id !== insightId) return insight
        
        const hasUpvoted = insight.upvotes.includes(currentUser.id)
        return {
          ...insight,
          upvotes: hasUpvoted
            ? insight.upvotes.filter(id => id !== currentUser.id)
            : [...insight.upvotes, currentUser.id]
        }
      })
    )
  }

  const getCategoryIcon = (category: SharedInsight['category']) => {
    switch (category) {
      case 'observation':
        return <Eye size={16} weight="fill" />
      case 'issue':
        return <WarningCircle size={16} weight="fill" />
      case 'recommendation':
        return <Lightbulb size={16} weight="fill" />
      case 'question':
        return <Question size={16} weight="fill" />
    }
  }

  const getCategoryColor = (category: SharedInsight['category']) => {
    switch (category) {
      case 'observation':
        return 'bg-accent/20 text-accent border-accent/30'
      case 'issue':
        return 'bg-destructive/20 text-destructive border-destructive/30'
      case 'recommendation':
        return 'bg-warning/20 text-warning border-warning/30'
      case 'question':
        return 'bg-primary/20 text-primary border-primary/30'
    }
  }

  const filteredInsights = filterCategory === 'all'
    ? sharedInsights
    : sharedInsights.filter(i => i.category === filterCategory)

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="observation">Observations</SelectItem>
            <SelectItem value="issue">Issues</SelectItem>
            <SelectItem value="recommendation">Recommendations</SelectItem>
            <SelectItem value="question">Questions</SelectItem>
          </SelectContent>
        </Select>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus size={18} weight="bold" />
              Share Insight
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Share New Insight</DialogTitle>
              <DialogDescription>
                Share an observation, issue, recommendation, or question with your team
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Brief summary of your insight"
                  value={newInsight.title}
                  onChange={(e) => setNewInsight(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select 
                  value={newInsight.category}
                  onValueChange={(value) => setNewInsight(prev => ({ 
                    ...prev, 
                    category: value as SharedInsight['category'] 
                  }))}
                >
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="observation">Observation</SelectItem>
                    <SelectItem value="issue">Issue</SelectItem>
                    <SelectItem value="recommendation">Recommendation</SelectItem>
                    <SelectItem value="question">Question</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="command">Related Command (Optional)</Label>
                <Select 
                  value={newInsight.commandId}
                  onValueChange={(value) => setNewInsight(prev => ({ ...prev, commandId: value }))}
                >
                  <SelectTrigger id="command">
                    <SelectValue placeholder="Select a command" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {commandHistory.slice(0, 20).map(cmd => (
                      <SelectItem key={cmd.id} value={cmd.id}>
                        {cmd.transcription.slice(0, 50)}...
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide details about your insight"
                  rows={6}
                  value={newInsight.description}
                  onChange={(e) => setNewInsight(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateInsight}>
                Share Insight
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="h-[600px]">
        <div className="space-y-4 pr-4">
          {filteredInsights.length === 0 ? (
            <Card className="p-12">
              <div className="text-center text-muted-foreground">
                <Lightbulb size={48} weight="thin" className="mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No insights yet</p>
                <p className="text-sm">Share your observations and findings with the team</p>
              </div>
            </Card>
          ) : (
            filteredInsights.map(insight => (
              <Card key={insight.id} className="hover:border-accent/50 transition-colors">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={getCategoryColor(insight.category)}>
                          <span className="flex items-center gap-1">
                            {getCategoryIcon(insight.category)}
                            {insight.category}
                          </span>
                        </Badge>
                        {insight.commandId && (
                          <Badge variant="outline">
                            Linked to Command
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg">{insight.title}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Avatar className="h-6 w-6 bg-primary">
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {insight.authorName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span>{insight.authorName}</span>
                        <span>•</span>
                        <span>{getTimeAgo(insight.timestamp)}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`gap-1 ${insight.upvotes.includes(currentUser?.id || '') ? 'text-accent' : ''}`}
                        onClick={() => handleUpvote(insight.id)}
                      >
                        <ArrowUp size={18} weight={insight.upvotes.includes(currentUser?.id || '') ? 'fill' : 'regular'} />
                        {insight.upvotes.length}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-foreground whitespace-pre-wrap">
                    {insight.description}
                  </p>

                  {insight.comments.length > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-3">
                        <h4 className="text-sm font-medium flex items-center gap-2">
                          <ChatCircle size={16} weight="fill" />
                          Comments ({insight.comments.length})
                        </h4>
                        {insight.comments.map(comment => (
                          <div key={comment.id} className="flex gap-3 pl-4 border-l-2 border-border">
                            <Avatar className="h-7 w-7 bg-muted">
                              <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                                {comment.authorName.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">{comment.authorName}</span>
                                <span>•</span>
                                <span>{getTimeAgo(comment.timestamp)}</span>
                              </div>
                              <p className="text-sm">{comment.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a comment..."
                      value={commentText[insight.id] || ''}
                      onChange={(e) => setCommentText(prev => ({ 
                        ...prev, 
                        [insight.id]: e.target.value 
                      }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleAddComment(insight.id)
                        }
                      }}
                    />
                    <Button 
                      size="sm"
                      onClick={() => handleAddComment(insight.id)}
                      disabled={!commentText[insight.id]?.trim()}
                    >
                      <ChatCircle size={18} weight="fill" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

export default SharedInsights
