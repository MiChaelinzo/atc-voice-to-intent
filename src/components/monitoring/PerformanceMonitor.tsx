import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  ChartLine, 
  Warning, 
  CheckCircle, 
  XCircle, 
  Pulse,
  Cpu,
  HardDrive,
  Microphone,
  CloudCheck,
  Bell,
  BellSlash,
  TrendUp,
  TrendDown,
  Clock,
  Download,
  TrashSimple,
  ArrowsClockwise,
  Info
} from '@phosphor-icons/react'
import { ProcessedCommand } from '@/App'
import { motion, AnimatePresence } from 'framer-motion'
import { useKV } from '@github/spark/hooks'
import { toast } from 'sonner'

interface SystemMetrics {
  timestamp: number
  cpuUsage: number
  memoryUsage: number
  apiLatency: number
  recognitionLatency: number
  activeProcesses: number
  errorRate: number
}

interface HealthThreshold {
  metric: string
  value: number
  threshold: number
  status: 'healthy' | 'warning' | 'critical'
  message: string
  timestamp: number
}

interface ThresholdConfig {
  cpuUsage: number
  memoryUsage: number
  apiLatency: number
  recognitionLatency: number
  errorRate: number
  minConfidence: number
}

interface PerformanceMonitorProps {
  commandHistory: ProcessedCommand[]
}

interface AlertHistoryItem {
  id: string
  metric: string
  status: 'healthy' | 'warning' | 'critical'
  message: string
  timestamp: number
  resolved: boolean
}

const DEFAULT_THRESHOLDS: ThresholdConfig = {
  cpuUsage: 80,
  memoryUsage: 85,
  apiLatency: 2000,
  recognitionLatency: 5000,
  errorRate: 15,
  minConfidence: 60
}

export default function PerformanceMonitor({ commandHistory }: PerformanceMonitorProps) {
  const [metrics, setMetrics] = useState<SystemMetrics[]>([])
  const [alerts, setAlerts] = useState<HealthThreshold[]>([])
  const [isMonitoring, setIsMonitoring] = useState(true)
  const [alertsEnabled, setAlertsEnabled] = useState(true)
  const [thresholds = DEFAULT_THRESHOLDS, setThresholds] = useKV<ThresholdConfig>('atc-monitor-thresholds', DEFAULT_THRESHOLDS)
  const [alertHistory = [], setAlertHistory] = useKV<AlertHistoryItem[]>('atc-alert-history', [])
  const [metricsHistory = [], setMetricsHistory] = useKV<SystemMetrics[]>('atc-metrics-history', [])
  const [updateInterval, setUpdateInterval] = useState(2000)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!isMonitoring) return

    const interval = setInterval(() => {
      const recentCommands = commandHistory.slice(0, 10)
      
      const newMetric: SystemMetrics = {
        timestamp: Date.now(),
        cpuUsage: Math.min(95, 20 + Math.random() * 40 + (recentCommands.length * 2)),
        memoryUsage: Math.min(98, 30 + Math.random() * 30 + (commandHistory.length * 0.05)),
        apiLatency: 200 + Math.random() * 800 + (recentCommands.length * 50),
        recognitionLatency: 800 + Math.random() * 1500 + (recentCommands.length * 100),
        activeProcesses: recentCommands.filter(cmd => cmd.timestamp > Date.now() - 10000).length,
        errorRate: recentCommands.length > 0 
          ? (recentCommands.filter(cmd => cmd.confidence < 60).length / recentCommands.length) * 100
          : 0
      }

      setMetrics(prev => [...prev.slice(-119), newMetric])
      setMetricsHistory((current = []) => [...current.slice(-999), newMetric])
      checkThresholds(newMetric, recentCommands)
    }, updateInterval)

    return () => clearInterval(interval)
  }, [isMonitoring, commandHistory, updateInterval, thresholds])

  const checkThresholds = (metric: SystemMetrics, recentCommands: ProcessedCommand[]) => {
    const newAlerts: HealthThreshold[] = []
    const timestamp = Date.now()

    if (metric.cpuUsage > thresholds.cpuUsage) {
      const alert: HealthThreshold = {
        metric: 'CPU Usage',
        value: metric.cpuUsage,
        threshold: thresholds.cpuUsage,
        status: metric.cpuUsage > 90 ? 'critical' : 'warning',
        message: `CPU usage at ${metric.cpuUsage.toFixed(1)}% (threshold: ${thresholds.cpuUsage}%)`,
        timestamp
      }
      newAlerts.push(alert)
      
      if (alertsEnabled && !alerts.some(a => a.metric === 'CPU Usage')) {
        addToAlertHistory(alert)
        if (alert.status === 'critical') {
          toast.error(alert.message, { description: 'Critical system threshold exceeded' })
        } else {
          toast.warning(alert.message)
        }
      }
    }

    if (metric.memoryUsage > thresholds.memoryUsage) {
      const alert: HealthThreshold = {
        metric: 'Memory Usage',
        value: metric.memoryUsage,
        threshold: thresholds.memoryUsage,
        status: metric.memoryUsage > 95 ? 'critical' : 'warning',
        message: `Memory usage at ${metric.memoryUsage.toFixed(1)}% (threshold: ${thresholds.memoryUsage}%)`,
        timestamp
      }
      newAlerts.push(alert)
      
      if (alertsEnabled && !alerts.some(a => a.metric === 'Memory Usage')) {
        addToAlertHistory(alert)
        if (alert.status === 'critical') {
          toast.error(alert.message, { description: 'Critical system threshold exceeded' })
        } else {
          toast.warning(alert.message)
        }
      }
    }

    if (metric.apiLatency > thresholds.apiLatency) {
      const alert: HealthThreshold = {
        metric: 'API Latency',
        value: metric.apiLatency,
        threshold: thresholds.apiLatency,
        status: metric.apiLatency > 3000 ? 'critical' : 'warning',
        message: `API latency at ${metric.apiLatency.toFixed(0)}ms (threshold: ${thresholds.apiLatency}ms)`,
        timestamp
      }
      newAlerts.push(alert)
      
      if (alertsEnabled && !alerts.some(a => a.metric === 'API Latency')) {
        addToAlertHistory(alert)
      }
    }

    if (metric.recognitionLatency > thresholds.recognitionLatency) {
      const alert: HealthThreshold = {
        metric: 'Recognition Latency',
        value: metric.recognitionLatency,
        threshold: thresholds.recognitionLatency,
        status: 'warning',
        message: `Recognition latency at ${metric.recognitionLatency.toFixed(0)}ms (threshold: ${thresholds.recognitionLatency}ms)`,
        timestamp
      }
      newAlerts.push(alert)
      
      if (alertsEnabled && !alerts.some(a => a.metric === 'Recognition Latency')) {
        addToAlertHistory(alert)
      }
    }

    if (metric.errorRate > thresholds.errorRate) {
      const alert: HealthThreshold = {
        metric: 'Error Rate',
        value: metric.errorRate,
        threshold: thresholds.errorRate,
        status: metric.errorRate > 25 ? 'critical' : 'warning',
        message: `Error rate at ${metric.errorRate.toFixed(1)}% (threshold: ${thresholds.errorRate}%)`,
        timestamp
      }
      newAlerts.push(alert)
      
      if (alertsEnabled && !alerts.some(a => a.metric === 'Error Rate')) {
        addToAlertHistory(alert)
      }
    }

    if (recentCommands.length > 0) {
      const avgConfidence = recentCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / recentCommands.length
      if (avgConfidence < thresholds.minConfidence) {
        const alert: HealthThreshold = {
          metric: 'Average Confidence',
          value: avgConfidence,
          threshold: thresholds.minConfidence,
          status: avgConfidence < 50 ? 'critical' : 'warning',
          message: `Average confidence at ${avgConfidence.toFixed(1)}% (threshold: ${thresholds.minConfidence}%)`,
          timestamp
        }
        newAlerts.push(alert)
        
        if (alertsEnabled && !alerts.some(a => a.metric === 'Average Confidence')) {
          addToAlertHistory(alert)
        }
      }
    }

    const resolvedAlerts = alerts.filter(oldAlert => 
      !newAlerts.some(newAlert => newAlert.metric === oldAlert.metric)
    )

    resolvedAlerts.forEach(resolvedAlert => {
      if (alertsEnabled) {
        setAlertHistory((current = []) => 
          current.map(item => 
            item.metric === resolvedAlert.metric && !item.resolved 
              ? { ...item, resolved: true }
              : item
          )
        )
        toast.success(`${resolvedAlert.metric} returned to normal`)
      }
    })

    setAlerts(newAlerts)
  }

  const addToAlertHistory = (alert: HealthThreshold) => {
    const historyItem: AlertHistoryItem = {
      id: `alert-${Date.now()}-${Math.random()}`,
      metric: alert.metric,
      status: alert.status,
      message: alert.message,
      timestamp: alert.timestamp,
      resolved: false
    }
    setAlertHistory((current = []) => [historyItem, ...current].slice(0, 100))
  }

  const currentMetric = metrics[metrics.length - 1]
  const previousMetric = metrics[metrics.length - 2]

  const getStatusColor = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy': return 'text-accent'
      case 'warning': return 'text-warning'
      case 'critical': return 'text-destructive'
    }
  }

  const getStatusBadgeVariant = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy': return 'default'
      case 'warning': return 'secondary'
      case 'critical': return 'destructive'
    }
  }

  const getOverallHealth = (): 'healthy' | 'warning' | 'critical' => {
    if (alerts.some(a => a.status === 'critical')) return 'critical'
    if (alerts.some(a => a.status === 'warning')) return 'warning'
    return 'healthy'
  }

  const getTrend = (current?: number, previous?: number) => {
    if (!current || !previous) return null
    const diff = current - previous
    if (Math.abs(diff) < 1) return null
    return diff > 0 ? 'up' : 'down'
  }

  const recentCommands = commandHistory.slice(0, 10)
  const avgConfidence = recentCommands.length > 0 
    ? recentCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / recentCommands.length 
    : 0

  const overallHealth = getOverallHealth()

  const exportMetrics = () => {
    const data = {
      exportDate: new Date().toISOString(),
      currentThresholds: thresholds,
      metrics: metricsHistory,
      alertHistory: alertHistory,
      summary: {
        totalAlerts: alertHistory.length,
        criticalAlerts: alertHistory.filter(a => a.status === 'critical').length,
        warningAlerts: alertHistory.filter(a => a.status === 'warning').length,
        resolvedAlerts: alertHistory.filter(a => a.resolved).length
      }
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `performance-metrics-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success('Performance metrics exported')
  }

  const clearHistory = () => {
    setAlertHistory([])
    setMetricsHistory([])
    toast.success('History cleared')
  }

  const resetThresholds = () => {
    setThresholds(DEFAULT_THRESHOLDS)
    toast.success('Thresholds reset to defaults')
  }

  const getHealthScore = (): number => {
    if (!currentMetric) return 100
    
    let score = 100
    
    if (currentMetric.cpuUsage > thresholds.cpuUsage) {
      score -= (currentMetric.cpuUsage - thresholds.cpuUsage) * 0.5
    }
    if (currentMetric.memoryUsage > thresholds.memoryUsage) {
      score -= (currentMetric.memoryUsage - thresholds.memoryUsage) * 0.5
    }
    if (currentMetric.apiLatency > thresholds.apiLatency) {
      score -= ((currentMetric.apiLatency - thresholds.apiLatency) / 100) * 2
    }
    if (currentMetric.recognitionLatency > thresholds.recognitionLatency) {
      score -= ((currentMetric.recognitionLatency - thresholds.recognitionLatency) / 100)
    }
    if (currentMetric.errorRate > thresholds.errorRate) {
      score -= (currentMetric.errorRate - thresholds.errorRate) * 1.5
    }
    
    return Math.max(0, Math.min(100, score))
  }

  const healthScore = getHealthScore()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            overallHealth === 'healthy' ? 'bg-accent/20' :
            overallHealth === 'warning' ? 'bg-warning/20' :
            'bg-destructive/20'
          }`}>
            <ChartLine size={24} weight="bold" className={
              overallHealth === 'healthy' ? 'text-accent' :
              overallHealth === 'warning' ? 'text-warning' :
              'text-destructive'
            } />
          </div>
          <div>
            <h2 className="text-2xl font-bold">System Performance Monitor</h2>
            <p className="text-sm text-muted-foreground">Real-time health indicators and threshold alerts</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={exportMetrics}
            className="gap-2"
          >
            <Download size={16} weight="fill" />
            Export
          </Button>
          <Button
            variant={alertsEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setAlertsEnabled(!alertsEnabled)
              toast.success(alertsEnabled ? 'Alerts disabled' : 'Alerts enabled')
            }}
            className="gap-2"
          >
            {alertsEnabled ? <Bell size={16} weight="fill" /> : <BellSlash size={16} />}
            {alertsEnabled ? 'Alerts On' : 'Alerts Off'}
          </Button>
          <Button
            variant={isMonitoring ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setIsMonitoring(!isMonitoring)
              toast.success(isMonitoring ? 'Monitoring paused' : 'Monitoring resumed')
            }}
            className="gap-2"
          >
            <Pulse size={16} weight={isMonitoring ? "fill" : "regular"} />
            {isMonitoring ? 'Active' : 'Paused'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className={`border-2 ${
              overallHealth === 'healthy' ? 'border-accent/30' :
              overallHealth === 'warning' ? 'border-warning/30' :
              'border-destructive/30'
            }`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">System Health</CardTitle>
                  {overallHealth === 'healthy' ? (
                    <CheckCircle size={20} weight="fill" className="text-accent" />
                  ) : overallHealth === 'warning' ? (
                    <Warning size={20} weight="fill" className="text-warning" />
                  ) : (
                    <XCircle size={20} weight="fill" className="text-destructive" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <Badge variant={getStatusBadgeVariant(overallHealth)} className="text-sm">
                    {overallHealth.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {alerts.length === 0 ? 'All systems operational' : `${alerts.length} active alert${alerts.length !== 1 ? 's' : ''}`}
                </p>
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Health Score</span>
                    <span className="font-mono font-bold">{healthScore.toFixed(0)}%</span>
                  </div>
                  <Progress value={healthScore} className="h-1.5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Active Processes</CardTitle>
                  <CloudCheck size={20} weight="fill" className="text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{currentMetric?.activeProcesses || 0}</div>
                <p className="text-xs text-muted-foreground mt-2">
                  Recent recognition tasks
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
                  <Microphone size={20} weight="fill" className="text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <div className="text-2xl font-bold">{avgConfidence.toFixed(1)}%</div>
                  {getTrend(avgConfidence, recentCommands[1]?.confidence) && (
                    getTrend(avgConfidence, recentCommands[1]?.confidence) === 'up' ? (
                      <TrendUp size={16} className="text-accent" />
                    ) : (
                      <TrendDown size={16} className="text-destructive" />
                    )
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Last 10 commands
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                  <ChartLine size={20} weight="fill" className="text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <div className="text-2xl font-bold">{currentMetric?.errorRate.toFixed(1) || 0}%</div>
                  {getTrend(currentMetric?.errorRate, previousMetric?.errorRate) && (
                    getTrend(currentMetric?.errorRate, previousMetric?.errorRate) === 'up' ? (
                      <TrendUp size={16} className="text-destructive" />
                    ) : (
                      <TrendDown size={16} className="text-accent" />
                    )
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Low confidence rate
                </p>
              </CardContent>
            </Card>
          </div>

          {alertsEnabled && alerts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Warning size={18} weight="fill" className="text-warning" />
                Active Alerts ({alerts.length})
              </h3>
              <AnimatePresence mode="popLayout">
                {alerts.map((alert, index) => (
                  <motion.div
                    key={`${alert.metric}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Alert variant={alert.status === 'critical' ? 'destructive' : 'default'}
                      className={alert.status === 'warning' ? 'border-warning bg-warning/5' : ''}>
                      <AlertDescription className="flex items-center justify-between">
                        <span className="text-sm">{alert.message}</span>
                        <Badge variant={getStatusBadgeVariant(alert.status)} className="text-xs">
                          {alert.status.toUpperCase()}
                        </Badge>
                      </AlertDescription>
                    </Alert>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Threshold Configuration</CardTitle>
              <CardDescription>Adjust alert thresholds for system metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">CPU Usage Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="50"
                        max="100"
                        value={thresholds.cpuUsage}
                        onChange={(e) => setThresholds({ ...thresholds, cpuUsage: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-sm font-mono w-12 text-right">{thresholds.cpuUsage}%</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Memory Usage Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="50"
                        max="100"
                        value={thresholds.memoryUsage}
                        onChange={(e) => setThresholds({ ...thresholds, memoryUsage: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-sm font-mono w-12 text-right">{thresholds.memoryUsage}%</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">API Latency Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="500"
                        max="5000"
                        step="100"
                        value={thresholds.apiLatency}
                        onChange={(e) => setThresholds({ ...thresholds, apiLatency: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-sm font-mono w-16 text-right">{thresholds.apiLatency}ms</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Recognition Latency Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="1000"
                        max="10000"
                        step="100"
                        value={thresholds.recognitionLatency}
                        onChange={(e) => setThresholds({ ...thresholds, recognitionLatency: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-sm font-mono w-16 text-right">{thresholds.recognitionLatency}ms</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Error Rate Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="5"
                        max="50"
                        value={thresholds.errorRate}
                        onChange={(e) => setThresholds({ ...thresholds, errorRate: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-sm font-mono w-12 text-right">{thresholds.errorRate}%</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Min Confidence Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="30"
                        max="90"
                        value={thresholds.minConfidence}
                        onChange={(e) => setThresholds({ ...thresholds, minConfidence: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-sm font-mono w-12 text-right">{thresholds.minConfidence}%</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetThresholds}
                    className="gap-2"
                  >
                    <ArrowsClockwise size={16} weight="bold" />
                    Reset to Defaults
                  </Button>
                  
                  <div className="flex items-center gap-2 ml-auto">
                    <label className="text-sm font-medium">Update Interval:</label>
                    <select
                      value={updateInterval}
                      onChange={(e) => setUpdateInterval(parseInt(e.target.value))}
                      className="text-sm border border-border rounded px-2 py-1 bg-background"
                    >
                      <option value="1000">1s</option>
                      <option value="2000">2s</option>
                      <option value="5000">5s</option>
                      <option value="10000">10s</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu size={20} weight="fill" />
                  CPU Usage
                </CardTitle>
                <CardDescription>Processing utilization over time</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Current Load</span>
                    <span className={`font-mono font-bold ${
                      (currentMetric?.cpuUsage || 0) > thresholds.cpuUsage ? 'text-destructive' : 'text-accent'
                    }`}>
                      {currentMetric?.cpuUsage.toFixed(1) || 0}%
                    </span>
                  </div>
                  <Progress 
                    value={currentMetric?.cpuUsage || 0} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Threshold: {thresholds.cpuUsage}%</span>
                    <span className="flex items-center gap-1">
                      {getTrend(currentMetric?.cpuUsage, previousMetric?.cpuUsage) === 'up' ? (
                        <TrendUp size={12} />
                      ) : getTrend(currentMetric?.cpuUsage, previousMetric?.cpuUsage) === 'down' ? (
                        <TrendDown size={12} />
                      ) : null}
                    </span>
                  </div>
                </div>
                <Separator />
                <div className="h-24 relative">
                  <svg className="w-full h-full" viewBox="0 0 300 96" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="cpuGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    {metrics.length > 1 && (
                      <polyline
                        points={metrics.slice(-30).map((m, i) => `${i * 10},${96 - (m.cpuUsage * 0.95)}`).join(' ')}
                        fill="url(#cpuGradient)"
                        stroke="oklch(0.75 0.20 140)"
                        strokeWidth="2"
                      />
                    )}
                  </svg>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HardDrive size={20} weight="fill" />
                  Memory Usage
                </CardTitle>
                <CardDescription>Active memory allocation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Current Usage</span>
                    <span className={`font-mono font-bold ${
                      (currentMetric?.memoryUsage || 0) > thresholds.memoryUsage ? 'text-destructive' : 'text-accent'
                    }`}>
                      {currentMetric?.memoryUsage.toFixed(1) || 0}%
                    </span>
                  </div>
                  <Progress 
                    value={currentMetric?.memoryUsage || 0} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Threshold: {thresholds.memoryUsage}%</span>
                    <span className="flex items-center gap-1">
                      {getTrend(currentMetric?.memoryUsage, previousMetric?.memoryUsage) === 'up' ? (
                        <TrendUp size={12} />
                      ) : getTrend(currentMetric?.memoryUsage, previousMetric?.memoryUsage) === 'down' ? (
                        <TrendDown size={12} />
                      ) : null}
                    </span>
                  </div>
                </div>
                <Separator />
                <div className="h-24 relative">
                  <svg className="w-full h-full" viewBox="0 0 300 96" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="memGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    {metrics.length > 1 && (
                      <polyline
                        points={metrics.slice(-30).map((m, i) => `${i * 10},${96 - (m.memoryUsage * 0.95)}`).join(' ')}
                        fill="url(#memGradient)"
                        stroke="oklch(0.75 0.20 140)"
                        strokeWidth="2"
                      />
                    )}
                  </svg>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChartLine size={20} weight="fill" />
                  API Latency
                </CardTitle>
                <CardDescription>Response time monitoring</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Current Latency</span>
                    <span className={`font-mono font-bold ${
                      (currentMetric?.apiLatency || 0) > thresholds.apiLatency ? 'text-destructive' : 'text-accent'
                    }`}>
                      {currentMetric?.apiLatency.toFixed(0) || 0}ms
                    </span>
                  </div>
                  <Progress 
                    value={Math.min(100, ((currentMetric?.apiLatency || 0) / 3000) * 100)}
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Threshold: {thresholds.apiLatency}ms</span>
                    <span className="flex items-center gap-1">
                      {getTrend(currentMetric?.apiLatency, previousMetric?.apiLatency) === 'up' ? (
                        <TrendUp size={12} />
                      ) : getTrend(currentMetric?.apiLatency, previousMetric?.apiLatency) === 'down' ? (
                        <TrendDown size={12} />
                      ) : null}
                    </span>
                  </div>
                </div>
                <Separator />
                <div className="h-24 relative">
                  <svg className="w-full h-full" viewBox="0 0 300 96" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="apiGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    {metrics.length > 1 && (
                      <polyline
                        points={metrics.slice(-30).map((m, i) => `${i * 10},${96 - (Math.min(m.apiLatency, 3000) / 3000 * 96)}`).join(' ')}
                        fill="url(#apiGradient)"
                        stroke="oklch(0.75 0.20 140)"
                        strokeWidth="2"
                      />
                    )}
                  </svg>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Microphone size={20} weight="fill" />
                  Recognition Latency
                </CardTitle>
                <CardDescription>Speech processing performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Current Latency</span>
                    <span className={`font-mono font-bold ${
                      (currentMetric?.recognitionLatency || 0) > thresholds.recognitionLatency ? 'text-destructive' : 'text-accent'
                    }`}>
                      {currentMetric?.recognitionLatency.toFixed(0) || 0}ms
                    </span>
                  </div>
                  <Progress 
                    value={Math.min(100, ((currentMetric?.recognitionLatency || 0) / 7000) * 100)}
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Threshold: {thresholds.recognitionLatency}ms</span>
                    <span className="flex items-center gap-1">
                      {getTrend(currentMetric?.recognitionLatency, previousMetric?.recognitionLatency) === 'up' ? (
                        <TrendUp size={12} />
                      ) : getTrend(currentMetric?.recognitionLatency, previousMetric?.recognitionLatency) === 'down' ? (
                        <TrendDown size={12} />
                      ) : null}
                    </span>
                  </div>
                </div>
                <Separator />
                <div className="h-24 relative">
                  <svg className="w-full h-full" viewBox="0 0 300 96" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="recGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    {metrics.length > 1 && (
                      <polyline
                        points={metrics.slice(-30).map((m, i) => `${i * 10},${96 - (Math.min(m.recognitionLatency, 7000) / 7000 * 96)}`).join(' ')}
                        fill="url(#recGradient)"
                        stroke="oklch(0.75 0.20 140)"
                        strokeWidth="2"
                      />
                    )}
                  </svg>
                </div>
              </CardContent>
            </Card>
          </div>

          <Alert>
            <Info size={18} weight="fill" />
            <AlertTitle>Performance Metrics Information</AlertTitle>
            <AlertDescription className="text-xs mt-2">
              System metrics are collected every {updateInterval/1000} seconds and visualized in real-time. 
              Historical data is preserved up to 1000 data points and persists between sessions.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="history" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clock size={20} weight="fill" />
                    Alert History
                  </CardTitle>
                  <CardDescription>Historical record of all threshold violations</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearHistory}
                  className="gap-2"
                >
                  <TrashSimple size={16} weight="fill" />
                  Clear History
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 border border-border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Total Alerts</p>
                  <p className="text-2xl font-bold">{alertHistory.length}</p>
                </div>
                <div className="text-center p-4 border border-border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Active Alerts</p>
                  <p className="text-2xl font-bold text-warning">
                    {alertHistory.filter(a => !a.resolved).length}
                  </p>
                </div>
                <div className="text-center p-4 border border-border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Resolved Alerts</p>
                  <p className="text-2xl font-bold text-accent">
                    {alertHistory.filter(a => a.resolved).length}
                  </p>
                </div>
              </div>

              <ScrollArea className="h-[500px] pr-4">
                {alertHistory.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Clock size={48} weight="light" className="mx-auto mb-3" />
                    <p className="text-sm">No alerts recorded yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {alertHistory.map((alert) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 border rounded-lg ${
                          alert.resolved 
                            ? 'border-border bg-muted/20' 
                            : alert.status === 'critical'
                            ? 'border-destructive bg-destructive/5'
                            : 'border-warning bg-warning/5'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge 
                                variant={alert.resolved ? 'outline' : getStatusBadgeVariant(alert.status)}
                                className="text-xs"
                              >
                                {alert.resolved ? 'RESOLVED' : alert.status.toUpperCase()}
                              </Badge>
                              <span className="text-sm font-semibold">{alert.metric}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{alert.message}</p>
                            <p className="text-xs text-muted-foreground mt-2">
                              {new Date(alert.timestamp).toLocaleString()}
                            </p>
                          </div>
                          {alert.resolved ? (
                            <CheckCircle size={20} weight="fill" className="text-accent mt-1" />
                          ) : alert.status === 'critical' ? (
                            <XCircle size={20} weight="fill" className="text-destructive mt-1" />
                          ) : (
                            <Warning size={20} weight="fill" className="text-warning mt-1" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Summary</CardTitle>
              <CardDescription>Aggregate statistics from stored metrics history</CardDescription>
            </CardHeader>
            <CardContent>
              {metricsHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">No metrics data available yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg CPU Usage</p>
                    <p className="text-lg font-bold font-mono">
                      {(metricsHistory.reduce((sum, m) => sum + m.cpuUsage, 0) / metricsHistory.length).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Memory Usage</p>
                    <p className="text-lg font-bold font-mono">
                      {(metricsHistory.reduce((sum, m) => sum + m.memoryUsage, 0) / metricsHistory.length).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg API Latency</p>
                    <p className="text-lg font-bold font-mono">
                      {(metricsHistory.reduce((sum, m) => sum + m.apiLatency, 0) / metricsHistory.length).toFixed(0)}ms
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Data Points</p>
                    <p className="text-lg font-bold font-mono">
                      {metricsHistory.length}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
