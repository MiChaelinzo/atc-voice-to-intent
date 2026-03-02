import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
  TrendDown
} from '@phosphor-icons/react'
import { ProcessedCommand } from '@/App'
import { motion, AnimatePresence } from 'framer-motion'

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
  const [thresholds, setThresholds] = useState<ThresholdConfig>(DEFAULT_THRESHOLDS)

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

      setMetrics(prev => [...prev.slice(-59), newMetric])
      checkThresholds(newMetric, recentCommands)
    }, 2000)

    return () => clearInterval(interval)
  }, [isMonitoring, commandHistory])

  const checkThresholds = (metric: SystemMetrics, recentCommands: ProcessedCommand[]) => {
    const newAlerts: HealthThreshold[] = []

    if (metric.cpuUsage > thresholds.cpuUsage) {
      newAlerts.push({
        metric: 'CPU Usage',
        value: metric.cpuUsage,
        threshold: thresholds.cpuUsage,
        status: metric.cpuUsage > 90 ? 'critical' : 'warning',
        message: `CPU usage at ${metric.cpuUsage.toFixed(1)}% (threshold: ${thresholds.cpuUsage}%)`
      })
    }

    if (metric.memoryUsage > thresholds.memoryUsage) {
      newAlerts.push({
        metric: 'Memory Usage',
        value: metric.memoryUsage,
        threshold: thresholds.memoryUsage,
        status: metric.memoryUsage > 95 ? 'critical' : 'warning',
        message: `Memory usage at ${metric.memoryUsage.toFixed(1)}% (threshold: ${thresholds.memoryUsage}%)`
      })
    }

    if (metric.apiLatency > thresholds.apiLatency) {
      newAlerts.push({
        metric: 'API Latency',
        value: metric.apiLatency,
        threshold: thresholds.apiLatency,
        status: metric.apiLatency > 3000 ? 'critical' : 'warning',
        message: `API latency at ${metric.apiLatency.toFixed(0)}ms (threshold: ${thresholds.apiLatency}ms)`
      })
    }

    if (metric.recognitionLatency > thresholds.recognitionLatency) {
      newAlerts.push({
        metric: 'Recognition Latency',
        value: metric.recognitionLatency,
        threshold: thresholds.recognitionLatency,
        status: 'warning',
        message: `Recognition latency at ${metric.recognitionLatency.toFixed(0)}ms (threshold: ${thresholds.recognitionLatency}ms)`
      })
    }

    if (metric.errorRate > thresholds.errorRate) {
      newAlerts.push({
        metric: 'Error Rate',
        value: metric.errorRate,
        threshold: thresholds.errorRate,
        status: metric.errorRate > 25 ? 'critical' : 'warning',
        message: `Error rate at ${metric.errorRate.toFixed(1)}% (threshold: ${thresholds.errorRate}%)`
      })
    }

    if (recentCommands.length > 0) {
      const avgConfidence = recentCommands.reduce((sum, cmd) => sum + cmd.confidence, 0) / recentCommands.length
      if (avgConfidence < thresholds.minConfidence) {
        newAlerts.push({
          metric: 'Average Confidence',
          value: avgConfidence,
          threshold: thresholds.minConfidence,
          status: avgConfidence < 50 ? 'critical' : 'warning',
          message: `Average confidence at ${avgConfidence.toFixed(1)}% (threshold: ${thresholds.minConfidence}%)`
        })
      }
    }

    setAlerts(newAlerts)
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
            variant={alertsEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => setAlertsEnabled(!alertsEnabled)}
            className="gap-2"
          >
            {alertsEnabled ? <Bell size={16} weight="fill" /> : <BellSlash size={16} />}
            {alertsEnabled ? 'Alerts On' : 'Alerts Off'}
          </Button>
          <Button
            variant={isMonitoring ? "default" : "outline"}
            size="sm"
            onClick={() => setIsMonitoring(!isMonitoring)}
            className="gap-2"
          >
            <Pulse size={16} weight={isMonitoring ? "fill" : "regular"} />
            {isMonitoring ? 'Monitoring' : 'Paused'}
          </Button>
        </div>
      </div>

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
            <div className="h-20 relative">
              <svg className="w-full h-full" viewBox="0 0 300 80" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="cpuGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <polyline
                  points={metrics.slice(-30).map((m, i) => `${i * 10},${80 - (m.cpuUsage * 0.8)}`).join(' ')}
                  fill="url(#cpuGradient)"
                  stroke="oklch(0.75 0.20 140)"
                  strokeWidth="2"
                />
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
            <div className="h-20 relative">
              <svg className="w-full h-full" viewBox="0 0 300 80" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="memGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <polyline
                  points={metrics.slice(-30).map((m, i) => `${i * 10},${80 - (m.memoryUsage * 0.8)}`).join(' ')}
                  fill="url(#memGradient)"
                  stroke="oklch(0.75 0.20 140)"
                  strokeWidth="2"
                />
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
            <div className="h-20 relative">
              <svg className="w-full h-full" viewBox="0 0 300 80" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="apiGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <polyline
                  points={metrics.slice(-30).map((m, i) => `${i * 10},${80 - (Math.min(m.apiLatency, 3000) / 3000 * 80)}`).join(' ')}
                  fill="url(#apiGradient)"
                  stroke="oklch(0.75 0.20 140)"
                  strokeWidth="2"
                />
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
            <div className="h-20 relative">
              <svg className="w-full h-full" viewBox="0 0 300 80" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="recGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="oklch(0.75 0.20 140)" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <polyline
                  points={metrics.slice(-30).map((m, i) => `${i * 10},${80 - (Math.min(m.recognitionLatency, 7000) / 7000 * 80)}`).join(' ')}
                  fill="url(#recGradient)"
                  stroke="oklch(0.75 0.20 140)"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Threshold Configuration</CardTitle>
          <CardDescription>Adjust alert thresholds for system metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
        </CardContent>
      </Card>
    </div>
  )
}
