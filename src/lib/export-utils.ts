import { ProcessedCommand } from '@/App'
import { format } from 'date-fns'

export interface ExportData {
  filteredData: ProcessedCommand[]
  detailedStats: any[]
  insights: string[]
  filters: {
    accents: string[]
    timeWindow: string
    groupBy: string
    confidenceThreshold: number | null
  }
}

export function exportToCSV(data: ExportData) {
  const { filteredData, detailedStats, insights, filters } = data
  
  const filterInfo = [
    'AIR Lab ATC - Drill-Down Analysis Export',
    `Export Date: ${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}`,
    '',
    'Applied Filters:',
    `Time Window: ${filters.timeWindow}`,
    `Group By: ${filters.groupBy}`,
    `Accents: ${filters.accents.length > 0 ? filters.accents.join(', ') : 'All'}`,
    `Min Confidence: ${filters.confidenceThreshold ? filters.confidenceThreshold + '%' : 'None'}`,
    `Total Communications: ${filteredData.length}`,
    '',
    'Key Insights:',
    ...insights.map(i => `- ${i}`),
    '',
    ''
  ].join('\n')

  const detailedStatsSection = [
    'DETAILED PERFORMANCE BREAKDOWN',
    'Accent,Channel,Count,Avg Confidence (%),Avg Audio Quality (%),Flagged Count,Success Rate (%),High Conf,Medium Conf,Low Conf',
    ...detailedStats.map(stat => 
      [
        stat.accent,
        stat.channel,
        stat.count,
        (stat.avgConfidence * 100).toFixed(2),
        (stat.avgAudioQuality * 100).toFixed(2),
        stat.flaggedCount,
        stat.successRate.toFixed(2),
        stat.confidenceDistribution.high,
        stat.confidenceDistribution.medium,
        stat.confidenceDistribution.low
      ].join(',')
    ),
    '',
    ''
  ].join('\n')

  const commandTypesSection = [
    'COMMAND TYPE DISTRIBUTION BY ACCENT AND CHANNEL',
    'Accent,Channel,Command Type,Count',
    ...detailedStats.flatMap(stat =>
      Object.entries(stat.commandTypes).map(([type, count]) =>
        [stat.accent, stat.channel, type.replace(/_/g, ' '), count].join(',')
      )
    ),
    '',
    ''
  ].join('\n')

  const rawDataSection = [
    'RAW COMMUNICATION DATA',
    'Timestamp,Date/Time,Channel,Accent,Transcription,Confidence (%),Audio Quality (%),Flagged,Commands,Command Types',
    ...filteredData.map(cmd => 
      [
        cmd.timestamp,
        format(new Date(cmd.timestamp), 'yyyy-MM-dd HH:mm:ss'),
        cmd.channelType,
        cmd.accent,
        `"${cmd.transcription.replace(/"/g, '""')}"`,
        (cmd.confidence * 100).toFixed(2),
        (cmd.audioQuality * 100).toFixed(2),
        cmd.flagged ? 'Yes' : 'No',
        cmd.commands.length,
        `"${cmd.commands.map(c => c.type).join('; ')}"`
      ].join(',')
    )
  ].join('\n')

  const csvContent = filterInfo + detailedStatsSection + commandTypesSection + rawDataSection

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `atc-drilldown-analysis-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportToPDF(data: ExportData, chartData: any[]) {
  const { filteredData, detailedStats, insights, filters } = data
  
  const doc = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>AIR Lab ATC - Drill-Down Analysis Report</title>
  <style>
    @page {
      size: A4;
      margin: 1.5cm;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #1a1a1a;
      background: white;
    }
    
    .header {
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      color: white;
      padding: 2rem;
      margin-bottom: 2rem;
      border-radius: 8px;
    }
    
    .header h1 {
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    
    .header p {
      font-size: 14px;
      opacity: 0.9;
    }
    
    .section {
      margin-bottom: 2rem;
      page-break-inside: avoid;
    }
    
    .section-title {
      font-size: 20px;
      font-weight: 600;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #3b82f6;
      color: #1e293b;
    }
    
    .filter-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    
    .filter-item {
      background: #f8fafc;
      padding: 1rem;
      border-radius: 6px;
      border-left: 3px solid #3b82f6;
    }
    
    .filter-label {
      font-size: 12px;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 0.25rem;
    }
    
    .filter-value {
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
    }
    
    .insights-box {
      background: #ecfdf5;
      border: 1px solid #10b981;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }
    
    .insights-box h3 {
      color: #065f46;
      font-size: 16px;
      margin-bottom: 1rem;
    }
    
    .insights-box ul {
      list-style: none;
    }
    
    .insights-box li {
      padding-left: 1.5rem;
      margin-bottom: 0.5rem;
      position: relative;
      color: #047857;
      font-size: 14px;
    }
    
    .insights-box li:before {
      content: "→";
      position: absolute;
      left: 0;
      font-weight: bold;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 1.5rem;
      font-size: 13px;
    }
    
    thead {
      background: #1e293b;
      color: white;
    }
    
    th {
      padding: 0.75rem;
      text-align: left;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    td {
      padding: 0.75rem;
      border-bottom: 1px solid #e2e8f0;
    }
    
    tbody tr:hover {
      background: #f8fafc;
    }
    
    tbody tr:nth-child(even) {
      background: #fafafa;
    }
    
    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      font-family: monospace;
    }
    
    .badge-vhf {
      background: #dbeafe;
      color: #1e40af;
    }
    
    .badge-hf {
      background: #fef3c7;
      color: #92400e;
    }
    
    .status-high {
      color: #10b981;
      font-weight: 600;
    }
    
    .status-medium {
      color: #f59e0b;
      font-weight: 600;
    }
    
    .status-low {
      color: #ef4444;
      font-weight: 600;
    }
    
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1rem;
      margin-bottom: 2rem;
    }
    
    .summary-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 1.25rem;
      text-align: center;
    }
    
    .summary-label {
      font-size: 12px;
      color: #64748b;
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .summary-value {
      font-size: 32px;
      font-weight: 700;
      font-family: monospace;
      color: #1e293b;
    }
    
    .footer {
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      font-size: 11px;
      color: #64748b;
    }
    
    .chart-placeholder {
      background: #f8fafc;
      border: 2px dashed #cbd5e1;
      border-radius: 8px;
      padding: 3rem;
      text-align: center;
      color: #64748b;
      margin-bottom: 1.5rem;
    }
    
    @media print {
      body {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      
      .section {
        page-break-inside: avoid;
      }
      
      .header {
        page-break-after: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🛫 AIR Lab ATC Analysis Report</h1>
    <p>Voice Command Recognition & Translation - Drill-Down Analysis</p>
    <p>Generated: ${format(new Date(), 'MMMM dd, yyyy • HH:mm:ss')}</p>
  </div>

  <div class="section">
    <h2 class="section-title">Applied Filters</h2>
    <div class="filter-grid">
      <div class="filter-item">
        <div class="filter-label">Time Window</div>
        <div class="filter-value">${filters.timeWindow}</div>
      </div>
      <div class="filter-item">
        <div class="filter-label">Group By</div>
        <div class="filter-value">${filters.groupBy}</div>
      </div>
      <div class="filter-item">
        <div class="filter-label">Selected Accents</div>
        <div class="filter-value">${filters.accents.length > 0 ? filters.accents.join(', ') : 'All Accents'}</div>
      </div>
      <div class="filter-item">
        <div class="filter-label">Min Confidence</div>
        <div class="filter-value">${filters.confidenceThreshold ? filters.confidenceThreshold + '%' : 'No Minimum'}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">Summary Statistics</h2>
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-label">Total Communications</div>
        <div class="summary-value">${filteredData.length}</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">VHF Count</div>
        <div class="summary-value">${filteredData.filter(c => c.channelType === 'VHF').length}</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">HF Count</div>
        <div class="summary-value">${filteredData.filter(c => c.channelType === 'HF').length}</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">Flagged</div>
        <div class="summary-value">${filteredData.filter(c => c.flagged).length}</div>
      </div>
    </div>
  </div>

  ${insights.length > 0 ? `
  <div class="section">
    <div class="insights-box">
      <h3>📊 Key Insights</h3>
      <ul>
        ${insights.map(insight => `<li>${insight}</li>`).join('')}
      </ul>
    </div>
  </div>
  ` : ''}

  <div class="section">
    <h2 class="section-title">Performance Breakdown by Accent & Channel</h2>
    <table>
      <thead>
        <tr>
          <th>Accent</th>
          <th>Channel</th>
          <th style="text-align: center;">Count</th>
          <th style="text-align: center;">Avg Confidence</th>
          <th style="text-align: center;">Audio Quality</th>
          <th style="text-align: center;">Success Rate</th>
          <th style="text-align: center;">Status</th>
        </tr>
      </thead>
      <tbody>
        ${detailedStats.map(stat => `
        <tr>
          <td><strong>${stat.accent}</strong></td>
          <td><span class="badge badge-${stat.channel.toLowerCase()}">${stat.channel}</span></td>
          <td style="text-align: center; font-family: monospace;">${stat.count}</td>
          <td style="text-align: center; font-family: monospace;">${(stat.avgConfidence * 100).toFixed(1)}%</td>
          <td style="text-align: center; font-family: monospace;">${(stat.avgAudioQuality * 100).toFixed(1)}%</td>
          <td style="text-align: center; font-family: monospace;">${stat.successRate.toFixed(0)}%</td>
          <td style="text-align: center;">
            <span class="status-${stat.avgConfidence >= 0.85 ? 'high' : stat.avgConfidence >= 0.70 ? 'medium' : 'low'}">
              ${stat.avgConfidence >= 0.85 ? '✓ High' : stat.avgConfidence >= 0.70 ? '⚠ Medium' : '✗ Low'}
            </span>
          </td>
        </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2 class="section-title">Confidence Distribution Details</h2>
    <table>
      <thead>
        <tr>
          <th>Accent</th>
          <th>Channel</th>
          <th style="text-align: center;">High (≥85%)</th>
          <th style="text-align: center;">Medium (70-84%)</th>
          <th style="text-align: center;">Low (&lt;70%)</th>
          <th style="text-align: center;">Flagged</th>
        </tr>
      </thead>
      <tbody>
        ${detailedStats.map(stat => `
        <tr>
          <td><strong>${stat.accent}</strong></td>
          <td><span class="badge badge-${stat.channel.toLowerCase()}">${stat.channel}</span></td>
          <td style="text-align: center; font-family: monospace;" class="status-high">${stat.confidenceDistribution.high}</td>
          <td style="text-align: center; font-family: monospace;" class="status-medium">${stat.confidenceDistribution.medium}</td>
          <td style="text-align: center; font-family: monospace;" class="status-low">${stat.confidenceDistribution.low}</td>
          <td style="text-align: center; font-family: monospace;">${stat.flaggedCount}</td>
        </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2 class="section-title">Top Command Types by Performance Group</h2>
    ${detailedStats.slice(0, 6).map(stat => `
      <div style="margin-bottom: 1.5rem;">
        <h4 style="margin-bottom: 0.5rem; color: #475569;">${stat.accent} - ${stat.channel} (${stat.count} comms, ${(stat.avgConfidence * 100).toFixed(1)}% avg confidence)</h4>
        <table style="font-size: 12px;">
          <thead>
            <tr style="background: #f1f5f9;">
              <th>Command Type</th>
              <th style="text-align: center;">Count</th>
              <th style="text-align: center;">Percentage</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(stat.commandTypes)
              .sort((a: any, b: any) => b[1] - a[1])
              .slice(0, 5)
              .map(([type, count]: [string, any]) => `
                <tr>
                  <td>${type.replace(/_/g, ' ')}</td>
                  <td style="text-align: center; font-family: monospace;">${count}</td>
                  <td style="text-align: center; font-family: monospace;">${((count / stat.count) * 100).toFixed(1)}%</td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    `).join('')}
  </div>

  <div class="footer">
    <p><strong>AIR Lab ATC Voice Command Recognition System</strong></p>
    <p>Proof-of-Concept Demonstration • Phase 1 Prototype • Not for Operational Use</p>
    <p>Report generated on ${format(new Date(), 'MMMM dd, yyyy')} at ${format(new Date(), 'HH:mm:ss')}</p>
  </div>
</body>
</html>
  `

  const blob = new Blob([doc], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  
  const printWindow = window.open(url, '_blank')
  
  if (printWindow) {
    printWindow.addEventListener('load', () => {
      setTimeout(() => {
        printWindow.print()
      }, 250)
    })
  }
}
