# AIR Lab ATC - API Documentation

## Overview

This documentation describes the APIs and integration endpoints for the AIR Lab ATC Voice Command Recognition platform. The system provides RESTful APIs for voice processing, command extraction, and data management.

**Base URL**: `https://api.airlab-atc.example.com/v1`  
**Authentication**: Bearer token required for all endpoints  
**Rate Limit**: 100 requests per minute per API key

---

## Authentication

### Obtain API Key

```http
POST /auth/api-key
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Response**:
```json
{
  "apiKey": "sk_live_abc123...",
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

### Using API Key

Include in all requests:
```http
Authorization: Bearer sk_live_abc123...
```

---

## Voice Processing API

### Process Audio File

Upload and process ATC voice communications.

```http
POST /voice/process
Content-Type: multipart/form-data
Authorization: Bearer {apiKey}

Parameters:
- audio: file (required) - Audio file (WAV, MP3, OGG)
- channelType: string (required) - "VHF" or "HF"
- language: string (optional) - ISO 639-1 code (default: "en")
- accentProfile: string (optional) - Accent identifier
```

**Response**:
```json
{
  "id": "cmd_abc123",
  "status": "completed",
  "transcription": "Singapore four three two cleared for takeoff runway two zero center",
  "confidence": 0.87,
  "audioQuality": 0.92,
  "processingTime": 1243,
  "commands": [
    {
      "type": "takeoff_clearance",
      "confidence": 0.89,
      "parameters": {
        "callsign": "SQ432",
        "runway": "20C"
      }
    }
  ],
  "metadata": {
    "channelType": "VHF",
    "language": "en",
    "accent": "singaporean"
  }
}
```

### Real-Time Transcription (WebSocket)

Connect to WebSocket for streaming audio processing.

```javascript
const ws = new WebSocket('wss://api.airlab-atc.example.com/v1/voice/stream');

ws.onopen = () => {
  ws.send(JSON.stringify({
    type: 'config',
    channelType: 'VHF',
    language: 'en'
  }));
};

// Send audio chunks
ws.send(audioChunk);

// Receive transcription
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log(data.transcription);
};
```

---

## Batch Processing API

### Submit Batch Job

Process multiple audio files in batch.

```http
POST /batch/submit
Content-Type: application/json
Authorization: Bearer {apiKey}

{
  "audioFiles": [
    {
      "url": "https://storage.example.com/audio1.wav",
      "channelType": "VHF"
    },
    {
      "url": "https://storage.example.com/audio2.wav",
      "channelType": "HF"
    }
  ],
  "language": "en",
  "callbackUrl": "https://your-app.com/webhook/batch-complete"
}
```

**Response**:
```json
{
  "batchId": "batch_xyz789",
  "status": "processing",
  "totalFiles": 2,
  "estimatedTime": 45
}
```

### Get Batch Status

```http
GET /batch/{batchId}
Authorization: Bearer {apiKey}
```

**Response**:
```json
{
  "batchId": "batch_xyz789",
  "status": "completed",
  "totalFiles": 2,
  "completed": 2,
  "failed": 0,
  "results": [
    {
      "fileId": "file_1",
      "commandId": "cmd_abc123",
      "status": "success"
    }
  ]
}
```

---

## Command History API

### Get Command History

```http
GET /commands?limit=50&offset=0&channelType=VHF&minConfidence=0.7
Authorization: Bearer {apiKey}
```

**Response**:
```json
{
  "total": 234,
  "limit": 50,
  "offset": 0,
  "commands": [
    {
      "id": "cmd_abc123",
      "timestamp": "2024-01-15T10:30:45Z",
      "transcription": "...",
      "confidence": 0.87,
      "commands": [...]
    }
  ]
}
```

### Get Single Command

```http
GET /commands/{commandId}
Authorization: Bearer {apiKey}
```

---

## Analytics API

### Get Performance Metrics

```http
GET /analytics/metrics?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer {apiKey}
```

**Response**:
```json
{
  "period": {
    "start": "2024-01-01T00:00:00Z",
    "end": "2024-01-31T23:59:59Z"
  },
  "metrics": {
    "totalProcessed": 1542,
    "averageConfidence": 0.84,
    "accuracyByChannel": {
      "VHF": 0.89,
      "HF": 0.78
    },
    "commandTypeDistribution": {
      "altitude_clearance": 342,
      "heading_instruction": 289
    }
  }
}
```

---

## Data Structures

### ProcessedCommand

```typescript
interface ProcessedCommand {
  id: string;
  timestamp: number;
  channelType: 'VHF' | 'HF';
  accent: string;
  transcription: string;
  confidence: number;
  audioQuality: number;
  commands: ExtractedCommand[];
  flagged: boolean;
}
```

### ExtractedCommand

```typescript
interface ExtractedCommand {
  type: string;
  parameters: Record<string, any>;
  confidence: number;
  rawText: string;
}
```

### Command Types

- `altitude_clearance`
- `heading_instruction`
- `speed_instruction`
- `frequency_change`
- `takeoff_clearance`
- `landing_clearance`
- `position_report`
- `radar_contact`

---

## Webhooks

### Configure Webhook

```http
POST /webhooks
Content-Type: application/json
Authorization: Bearer {apiKey}

{
  "url": "https://your-app.com/webhook",
  "events": ["command.processed", "batch.completed"]
}
```

### Webhook Events

#### command.processed
```json
{
  "event": "command.processed",
  "timestamp": "2024-01-15T10:30:45Z",
  "data": {
    "commandId": "cmd_abc123",
    "confidence": 0.87,
    "flagged": false
  }
}
```

---

## Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "invalid_audio_format",
    "message": "Audio format not supported. Use WAV, MP3, or OGG.",
    "statusCode": 400
  }
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `invalid_api_key` | 401 | API key invalid or expired |
| `rate_limit_exceeded` | 429 | Too many requests |
| `invalid_audio_format` | 400 | Unsupported audio format |
| `audio_quality_low` | 422 | Audio quality below threshold |
| `processing_timeout` | 504 | Processing took too long |

---

## SDK Examples

### Python

```python
import requests

API_KEY = "sk_live_abc123..."
BASE_URL = "https://api.airlab-atc.example.com/v1"

headers = {
    "Authorization": f"Bearer {API_KEY}"
}

with open("audio.wav", "rb") as f:
    files = {"audio": f}
    data = {
        "channelType": "VHF",
        "language": "en"
    }
    response = requests.post(
        f"{BASE_URL}/voice/process",
        headers=headers,
        files=files,
        data=data
    )
    
result = response.json()
print(f"Confidence: {result['confidence']}")
print(f"Transcription: {result['transcription']}")
```

### JavaScript

```javascript
const API_KEY = "sk_live_abc123...";
const BASE_URL = "https://api.airlab-atc.example.com/v1";

async function processAudio(audioFile) {
  const formData = new FormData();
  formData.append("audio", audioFile);
  formData.append("channelType", "VHF");
  formData.append("language", "en");

  const response = await fetch(`${BASE_URL}/voice/process`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${API_KEY}`
    },
    body: formData
  });

  return await response.json();
}
```

### cURL

```bash
curl -X POST https://api.airlab-atc.example.com/v1/voice/process \
  -H "Authorization: Bearer sk_live_abc123..." \
  -F "audio=@audio.wav" \
  -F "channelType=VHF" \
  -F "language=en"
```

---

## Rate Limits

| Plan | Rate Limit | Batch Limit |
|------|------------|-------------|
| Free | 10/min | 5 files |
| Standard | 100/min | 50 files |
| Enterprise | 1000/min | 500 files |

---

## Support

**Documentation**: https://docs.airlab-atc.example.com  
**Email**: api-support@airlab.sg  
**Status Page**: https://status.airlab-atc.example.com

**Last Updated**: 2024-01-15
