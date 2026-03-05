# Integration Guide

## Quick Start

### 1. Get Your API Key

Sign up at the AIR Lab ATC platform and generate your API key from the settings page.

### 2. Install SDK (Optional)

```bash
npm install @airlab/atc-sdk
# or
pip install airlab-atc
```

### 3. Make Your First Request

```javascript
const response = await fetch('https://api.airlab-atc.example.com/v1/voice/process', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: formData
});
```

---

## Common Integration Patterns

### Pattern 1: Real-Time Voice Processing

For live ATC communications:

```javascript
// Browser implementation
const mediaRecorder = new MediaRecorder(stream);
const ws = new WebSocket('wss://api.airlab-atc.example.com/v1/voice/stream');

mediaRecorder.ondataavailable = (event) => {
  if (event.data.size > 0) {
    ws.send(event.data);
  }
};

ws.onmessage = (event) => {
  const result = JSON.parse(event.data);
  displayTranscription(result.transcription);
  if (result.commands) {
    processCommands(result.commands);
  }
};
```

### Pattern 2: Batch Historical Analysis

For processing archived recordings:

```python
import asyncio
from airlab_atc import BatchClient

client = BatchClient(api_key="YOUR_API_KEY")

# Submit batch
batch = await client.submit_batch([
    {"url": "s3://bucket/recording1.wav", "channelType": "VHF"},
    {"url": "s3://bucket/recording2.wav", "channelType": "HF"}
])

# Poll for completion
while batch.status != "completed":
    await asyncio.sleep(5)
    batch.refresh()

# Get results
results = batch.get_results()
```

### Pattern 3: Webhook Integration

For asynchronous processing:

```javascript
// Express.js webhook endpoint
app.post('/webhook/atc-commands', (req, res) => {
  const event = req.body;
  
  if (event.event === 'command.processed') {
    const { commandId, confidence, flagged } = event.data;
    
    if (flagged || confidence < 0.8) {
      sendToQAQueue(commandId);
    } else {
      updateATMSystem(commandId);
    }
  }
  
  res.sendStatus(200);
});
```

---

## Best Practices

### Audio Quality

- **Sample Rate**: Minimum 16kHz, recommended 44.1kHz
- **Format**: WAV (uncompressed) for best results
- **Duration**: Process in 30-second chunks for optimal performance
- **Noise**: Pre-filter background noise when possible

### Error Handling

```javascript
async function processWithRetry(audioFile, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await processAudio(audioFile);
      
      if (result.confidence < 0.6) {
        console.warn('Low confidence result', result);
      }
      
      return result;
    } catch (error) {
      if (error.code === 'rate_limit_exceeded') {
        await sleep(5000);
        continue;
      }
      throw error;
    }
  }
}
```

### Confidence Thresholds

Recommended thresholds by channel type:

```javascript
const CONFIDENCE_THRESHOLDS = {
  VHF: {
    high: 0.85,
    acceptable: 0.70,
    review: 0.60
  },
  HF: {
    high: 0.75,
    acceptable: 0.60,
    review: 0.50
  }
};

function shouldAutoProcess(command) {
  const threshold = CONFIDENCE_THRESHOLDS[command.channelType];
  return command.confidence >= threshold.acceptable;
}
```

---

## Integration Examples

### Example 1: ATM System Integration

```typescript
import { ATCClient } from '@airlab/atc-sdk';

class ATMSystemIntegration {
  private client: ATCClient;
  
  constructor(apiKey: string) {
    this.client = new ATCClient(apiKey);
  }
  
  async processIncomingTransmission(audioBuffer: Buffer) {
    // Process audio
    const result = await this.client.processAudio(audioBuffer, {
      channelType: 'VHF',
      language: 'en'
    });
    
    // Extract clearance commands
    const clearances = result.commands.filter(
      cmd => cmd.type.includes('clearance')
    );
    
    // Update flight strips
    for (const clearance of clearances) {
      await this.updateFlightStrip(clearance);
    }
    
    return result;
  }
  
  private async updateFlightStrip(clearance: ExtractedCommand) {
    // Your ATM system logic here
  }
}
```

### Example 2: Training Data Collection

```python
from airlab_atc import ATCClient, DataCollector

client = ATCClient(api_key="YOUR_API_KEY")
collector = DataCollector()

async def collect_training_samples():
    recordings = load_recordings_from_directory("./recordings")
    
    for recording in recordings:
        result = await client.process_audio(
            audio_file=recording.path,
            channel_type=recording.channel,
            metadata={
                "accent": recording.accent,
                "sector": recording.sector
            }
        )
        
        # Collect for QA review
        if result.confidence < 0.8:
            collector.add_sample(
                audio=recording.path,
                transcription=result.transcription,
                ground_truth=None  # To be filled by reviewer
            )
    
    # Export for review
    collector.export("training_data_v1.json")
```

### Example 3: Multi-Language Support

```javascript
const LANGUAGE_CONFIGS = {
  'en-US': { accent: 'american', confidence: 0.85 },
  'en-GB': { accent: 'british', confidence: 0.85 },
  'en-IN': { accent: 'indian', confidence: 0.75 },
  'zh-CN': { accent: 'mandarin', confidence: 0.70 },
  'ja-JP': { accent: 'japanese', confidence: 0.70 }
};

async function processMultiLanguage(audioFile, detectedLanguage) {
  const config = LANGUAGE_CONFIGS[detectedLanguage];
  
  const result = await fetch(`${API_URL}/voice/process`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${API_KEY}` },
    body: createFormData(audioFile, {
      language: detectedLanguage.split('-')[0],
      accentProfile: config.accent
    })
  });
  
  const data = await result.json();
  
  // Language-specific confidence adjustment
  if (data.confidence >= config.confidence) {
    return { status: 'auto-approved', data };
  } else {
    return { status: 'needs-review', data };
  }
}
```

---

## Performance Optimization

### Parallel Processing

```python
import asyncio

async def process_batch_parallel(audio_files, max_concurrent=5):
    semaphore = asyncio.Semaphore(max_concurrent)
    
    async def process_with_limit(audio_file):
        async with semaphore:
            return await client.process_audio(audio_file)
    
    tasks = [process_with_limit(f) for f in audio_files]
    results = await asyncio.gather(*tasks)
    return results
```

### Caching Results

```javascript
const cache = new Map();

async function processWithCache(audioHash, audioFile) {
  if (cache.has(audioHash)) {
    return cache.get(audioHash);
  }
  
  const result = await processAudio(audioFile);
  cache.set(audioHash, result);
  
  return result;
}
```

---

## Testing

### Mock API for Development

```javascript
class MockATCAPI {
  async processAudio(file, options) {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      id: 'mock_' + Date.now(),
      transcription: 'Singapore four three two cleared for takeoff runway two zero center',
      confidence: 0.87,
      commands: [{
        type: 'takeoff_clearance',
        confidence: 0.89,
        parameters: {
          callsign: 'SQ432',
          runway: '20C'
        }
      }]
    };
  }
}
```

### Integration Tests

```python
import pytest
from airlab_atc import ATCClient

@pytest.mark.asyncio
async def test_voice_processing():
    client = ATCClient(api_key=TEST_API_KEY)
    
    with open('test_audio.wav', 'rb') as f:
        result = await client.process_audio(
            audio_file=f,
            channel_type='VHF'
        )
    
    assert result.confidence > 0.7
    assert len(result.commands) > 0
    assert result.commands[0].type in VALID_COMMAND_TYPES
```

---

## Monitoring & Debugging

### Enable Debug Logging

```javascript
const client = new ATCClient({
  apiKey: 'YOUR_API_KEY',
  debug: true,
  logLevel: 'verbose'
});

client.on('request', (req) => {
  console.log('API Request:', req);
});

client.on('response', (res) => {
  console.log('API Response:', res);
});
```

### Track API Usage

```python
from airlab_atc import UsageTracker

tracker = UsageTracker(api_key="YOUR_API_KEY")

# Get usage stats
stats = await tracker.get_usage(
    start_date="2024-01-01",
    end_date="2024-01-31"
)

print(f"Requests: {stats.total_requests}")
print(f"Processing time: {stats.avg_processing_time}ms")
print(f"Error rate: {stats.error_rate}%")
```

---

## Security

### Secure API Key Storage

```javascript
// Never commit API keys to version control
// Use environment variables
const API_KEY = process.env.AIRLAB_API_KEY;

// Or use secrets management
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');
const client = new SecretManagerServiceClient();
const [secret] = await client.accessSecretVersion({
  name: 'projects/PROJECT_ID/secrets/airlab-api-key/versions/latest'
});
```

### Webhook Signature Verification

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
    
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}
```

---

## Support & Resources

- **API Status**: https://status.airlab-atc.example.com
- **Community Forum**: https://community.airlab.sg
- **GitHub Examples**: https://github.com/airlab/atc-examples
- **Email Support**: api-support@airlab.sg
