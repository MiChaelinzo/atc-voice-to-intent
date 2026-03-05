# 🛩️ AIR Lab ATC - Voice Command Recognition & Translation Platform

> **Advanced Air Traffic Control Voice Recognition System**  
> Transforming voice communications into structured, actionable intelligence for modern ATM operations.

[![Phase](https://img.shields.io/badge/Phase-1%20Prototype-blue?style=for-the-badge)](https://github.com)
[![Status](https://img.shields.io/badge/Status-Proof%20of%20Concept-orange?style=for-the-badge)](https://github.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

---

## 🎯 Mission

Develop a robust, **accent-agnostic voice recognition and command translation capability** that reliably converts air traffic control communications into structured, actionable data for digital ATM tools—supporting both VHF and HF ATC environments with **uncompromising precision** in safety-critical operations.

## 🌟 Key Highlights

- **🌍 15+ Languages** — Supports English variants (US, UK, AU, IN, SG), Asian languages (Mandarin, Cantonese, Japanese, Korean), European languages (French, German, Spanish, Portuguese, Russian), and Arabic
- **🎙️ 50+ Accent Profiles** — Specialized recognition for diverse regional accents with phonological optimizations
- **📡 VHF/HF Channel Support** — Handles both high-quality VHF and degraded HF communications
- **🧠 AI-Powered Intent Extraction** — Transforms natural language into machine-readable ATM data structures
- **📊 Real-Time Analytics** — Comprehensive performance monitoring and system health dashboards
- **🤖 AI Chatbot Assistant** — Interactive support with text, voice, and file upload capabilities
- **👥 Collaboration Hub** — Share insights and coordinate with team members
- **🎓 Training Mode** — Interactive learning system with 6+ structured training modules
- **✅ Quality Assurance** — Systematic review workflows for flagged communications
- **⚡ Batch Processing** — Efficient processing of large audio datasets

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Voice Input Layer                        │
│  • Microphone Recording  • Web Speech API  • File Upload    │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│              Speech Recognition Engine                       │
│  • Multi-language Support  • Accent Detection               │
│  • VHF/HF Channel Simulation  • Noise Handling              │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│            AI-Powered NLP Processing                         │
│  • ICAO Phraseology Parsing  • Command Type Classification  │
│  • Parameter Extraction  • Confidence Scoring                │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│              Structured Output Layer                         │
│  • Command History  • Analytics Dashboard                   │
│  • Quality Assurance  • Export & Reporting                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Core Features

### 1️⃣ **Voice Input & Real-Time Transcription**
- **Multi-modal input**: Live microphone, audio file upload, simulated commands
- **Language & accent selection**: Configure for specific operational environments
- **Channel type simulation**: VHF (high quality) vs HF (degraded) characteristics
- **Real-time waveform visualization**: Visual feedback during recording
- **Confidence scoring**: Granular metrics for every transcription

### 2️⃣ **Command & Intent Extraction**
Automatically parses transcribed speech to identify:
- ✈️ **Altitude clearances** — "Climb and maintain flight level 350"
- 🧭 **Heading instructions** — "Turn left heading 270"
- 📍 **Position reports** — "Over ALPHA at 1845"
- 📻 **Frequency changes** — "Contact departure on 124.35"
- 🎯 **Speed restrictions** — "Reduce speed to 180 knots"
- 🚦 **Clearances** — "Cleared for ILS approach runway 24"

### 3️⃣ **Performance Analytics Dashboard**
- 📊 **Aggregate metrics**: Accuracy by channel type, accent, command type
- 📈 **Trend visualization**: Performance over time with interactive charts
- 🔍 **Drill-down analysis**: VHF vs HF comparison by accent and time period
- 🎯 **Benchmark tracking**: Progress toward 70% accuracy target

### 4️⃣ **Advanced Search & Filtering**
- 🔎 **Multi-criteria filtering**: Channel type, accent, confidence, command type
- 📅 **Date range selection**: Narrow results by timestamp
- 📋 **Export capability**: Download filtered data as CSV or JSON
- 🚩 **Quality flags**: Filter by audio quality and flagged items

### 5️⃣ **Quality Assurance Workflow**
- ✅ **Review queue**: Systematic processing of flagged communications
- ✏️ **Correction tools**: Edit transcriptions and command extractions
- 📝 **Notes & annotations**: Add context for training purposes
- 📊 **Review statistics**: Track QA team performance

### 6️⃣ **Batch Processing Engine**
- 📦 **Multi-file upload**: Process large audio datasets efficiently
- ⏸️ **Pause/resume controls**: Manage long-running batch jobs
- 📈 **Progress tracking**: Individual file status and batch statistics
- 💾 **Auto-integration**: Results automatically added to command history

### 7️⃣ **Real-Time Performance Monitoring**
- 🖥️ **System health dashboard**: CPU, memory, latency metrics
- 🚨 **Configurable alerts**: Custom thresholds for performance metrics
- 📉 **Historical trends**: SVG sparklines for metric visualization
- 📋 **Alert history**: Track threshold violations with resolved status
- 💾 **Data export**: JSON export for SLA monitoring and reporting

### 8️⃣ **Export & Reporting Center**
- 📄 **Multiple formats**: JSON, CSV, TXT with format-specific optimizations
- 🎛️ **Granular content control**: Select metadata, transcriptions, commands
- 🔍 **Advanced filtering**: Channel type, confidence level, date range
- 👁️ **Export preview**: Summary statistics before download
- ⚡ **Quick actions**: Pre-configured export presets

### 9️⃣ **Training Mode & Command Library**
- 📚 **6+ training modules**: Structured learning across command categories
- 🎓 **Difficulty levels**: Beginner, Intermediate, Advanced paths
- 💡 **Hints system**: Guided learning with explanations
- 📊 **Progress tracking**: Per-module accuracy with persistent scores
- 🔄 **Retry capability**: Practice until mastery

### 🔟 **Dialect-Specific Training Datasets**
- 🌏 **12+ preset samples**: Covering major global dialects
- 📊 **Dataset management**: Browse, filter, and search training samples
- 📤 **Custom uploads**: Contribute accent-specific data
- 🎯 **Recognition testing**: Validate performance on samples
- 📈 **Per-dialect analytics**: Track quality scores and accuracy
- 💾 **JSON export**: Download datasets for external use

### 1️⃣1️⃣ **AI Chatbot Assistant**
- 💬 **Text messaging**: Ask questions about ATC operations and ICAO phraseology
- 🎙️ **Voice recording**: Record and send voice messages
- 📎 **File uploads**: Attach images, videos, documents (10MB limit)
- 🧠 **GPT-4o powered**: Expert aviation knowledge and context awareness
- 💾 **Persistent history**: Chat conversations saved between sessions
- 📝 **Markdown support**: Rich formatted responses

### 1️⃣2️⃣ **Collaboration Hub**
- 👥 **Share insights**: Distribute findings with team members
- 📊 **Export for collaboration**: Formatted reports for stakeholders
- 💬 **Team coordination**: Real-time collaboration on analysis

### 1️⃣3️⃣ **Welcome & Onboarding**
- 🎯 **Multi-step introduction**: Platform capabilities showcase
- 🔐 **Authentication**: Login/signup with role-based access
- 👤 **User profiles**: Controller, Supervisor, Analyst, Researcher, Developer, Admin
- 🚀 **Guest mode**: Skip authentication for quick demos
- 💾 **Session persistence**: User data saved between visits

---

## 🎨 Design Philosophy

### Visual Identity
**Precision. Reliability. Aviation Excellence.**

The interface evokes the technical sophistication of aviation systems—designed to feel like a professional tool built for experts in safety-critical environments.

### Color Palette
- **Deep Aviation Blue** `oklch(0.35 0.15 240)` — Authority and technical competence
- **Technical Green** `oklch(0.75 0.20 140)` — High-confidence indicators and success states
- **Caution Amber** `oklch(0.70 0.20 50)` — Medium confidence warnings
- **Alert Red-Orange** `oklch(0.60 0.22 30)` — Low confidence and critical alerts

### Typography
- **Space Grotesk** — Geometric precision for UI elements and headings
- **JetBrains Mono** — Technical readability for data and transcriptions

### Motion Design
Animations reflect aviation system precision—swift, decisive, purposeful. No decorative flourishes, only functional transitions that enhance operational clarity.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, TypeScript, Vite |
| **UI Framework** | Tailwind CSS v4, Shadcn UI v4 |
| **State Management** | React Hooks, Spark KV (persistent storage) |
| **Icons** | Phosphor Icons (aviation-focused) |
| **Charts** | Recharts, D3.js |
| **AI/LLM** | Spark AI SDK (GPT-4o) |
| **Speech** | Web Speech API, Custom Audio Recording |
| **Animations** | Framer Motion, CSS Keyframes |

---

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Modern browser with Web Speech API support
- Microphone access (for voice input features)

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd spark-template

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to localhost:5173
```

### Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build
npm run preview
```

---

## 🎯 Usage Guide

### 1. **Getting Started**
Upon first launch, you'll be greeted with the Welcome & Onboarding flow:
- View platform capabilities and statistics
- Choose to login/signup or continue as guest
- Select your role (Controller, Analyst, etc.)

### 2. **Processing Voice Commands**

**Option A: Live Recording**
1. Navigate to **Voice** tab
2. Select language, accent profile, and channel type (VHF/HF)
3. Click microphone button to start recording
4. Speak ATC command clearly
5. Stop recording—transcription appears automatically
6. Review extracted commands and confidence scores

**Option B: Batch Processing**
1. Navigate to **Batch** tab
2. Upload multiple audio files
3. Configure channel type
4. Click "Process Batch"
5. Monitor progress and review results

### 3. **Analyzing Performance**
1. Navigate to **Analytics** tab
2. View aggregate metrics and trends
3. Use **Search** tab for advanced filtering
4. Navigate to **Monitor** tab for real-time system health
5. Export data from **Export** tab

### 4. **Quality Assurance**
1. Navigate to **QA** tab
2. Review flagged communications in queue
3. Approve, correct, or reject each item
4. Add notes for training purposes
5. Submit reviews to improve dataset quality

### 5. **Training & Learning**
1. Navigate to **Training** tab
2. Browse available modules by category/difficulty
3. Practice command recognition
4. View hints and explanations
5. Track your progress and accuracy

### 6. **AI Assistant**
1. Navigate to **Chat** tab
2. Type questions or click microphone to record voice
3. Attach files using paperclip or drag-and-drop
4. Receive expert AI responses with aviation context
5. Chat history persists between sessions

---

## 📊 Performance Benchmarks

### Target Accuracy (Phase 1)
| Environment | Target | Current Status |
|-------------|--------|---------------|
| **VHF (Clear)** | 85%+ | ✅ Tracking |
| **VHF (Noisy)** | 75%+ | 🎯 In Progress |
| **HF (Degraded)** | 70%+ | 🎯 In Progress |
| **Multi-accent** | 70%+ | 🎯 In Progress |

### System Performance
- **Transcription Latency**: <2s for typical 5-10s command
- **Intent Extraction**: <500ms post-transcription
- **Batch Processing**: 100+ files/hour (depends on audio length)
- **Dashboard Load Time**: <1s for 1000+ command history

---

## 🧪 Testing & Validation

### Supported Test Scenarios
- ✅ 15+ language configurations
- ✅ 50+ accent profile variations
- ✅ VHF and HF channel simulations
- ✅ Background noise handling
- ✅ Degraded audio quality
- ✅ Non-standard phraseology detection
- ✅ Incomplete transmission handling

### Sample Test Commands
```
"Singapore 237, climb and maintain flight level 350"
"United 871, turn left heading 270, vectors for ILS 24R"
"Cathay 456, reduce speed to 180 knots"
"Air France 209, contact departure on 124.35"
"Position ALPHA at time 1845, flight level 370"
```

---

## 🔐 Security & Privacy

- **Local Processing**: All speech processing happens in-browser where possible
- **No External Recording**: Audio not sent to third parties without consent
- **Persistent Storage**: Uses Spark KV (browser-based) for data persistence
- **User Authentication**: Optional role-based access control
- **Data Export Control**: Users control what data leaves the platform

---

## 🗺️ Roadmap

### ✅ Phase 1 Complete (Current)
- [x] Voice input with multi-language support
- [x] 50+ accent profiles
- [x] VHF/HF channel simulation
- [x] Command extraction and intent parsing
- [x] Analytics dashboard
- [x] Batch processing
- [x] Quality assurance workflow
- [x] Real-time performance monitoring
- [x] Export & reporting
- [x] Training mode with 6+ modules
- [x] Dialect-specific datasets
- [x] AI chatbot assistant
- [x] Welcome & onboarding
- [x] User authentication

### 🎯 Phase 2 Planned (Next 2-3 Months)
- [ ] Live VHF audio stream integration
- [ ] Enhanced noise cancellation algorithms
- [ ] Expanded training dataset (10,000+ samples)
- [ ] Real-time collaborative annotations
- [ ] Advanced AI model fine-tuning interface
- [ ] Integration with OpenSky Network data
- [ ] Multi-user workspace management
- [ ] API endpoints for external integrations

### 🚀 Phase 3 Vision (6-12 Months)
- [ ] Production-grade deployment
- [ ] Live operational trial with ANSP partner
- [ ] HF radio integration
- [ ] Advanced accent adaptation models
- [ ] Predictive intent suggestion
- [ ] Integration with digital ATM tools
- [ ] Mobile applications (iOS/Android)
- [ ] Enterprise deployment options

---

## 🤝 Contributing

This is a **proof-of-concept demonstration platform** developed for AIR Lab Singapore. Contributions are welcome for:

- Additional accent profiles and language support
- Training dataset samples
- Bug fixes and performance improvements
- Documentation enhancements
- Test scenario expansions

---

## 📚 Documentation

- **[PRD.md](./PRD.md)** — Complete product requirements document
- **[SECURITY.md](./SECURITY.md)** — Security policies and procedures
- **[LICENSE](./LICENSE)** — MIT License terms

### Key Documents
- Technical Architecture (Coming Soon)
- API Documentation (Coming Soon)
- User Guide (Coming Soon)
- Deployment Guide (Coming Soon)

---

## 🏢 About AIR Lab

**AIR Lab** is Singapore's Aviation Innovation Research Laboratory, dedicated to advancing air traffic management through digital transformation, AI-enabled capabilities, and collaborative research.

### Project Context
This proof-of-concept addresses a critical gap in aviation technology: the reliable conversion of voice communications into structured, actionable data for modern ATM systems. By enabling accent-agnostic recognition across diverse operational environments, AIR Lab aims to support:

- Enhanced situational awareness
- AI agent training and validation
- Controller workload analysis
- Regional collaboration and standardization
- Future autonomous ATM systems

---

## 📞 Contact & Support

**Project Owner**: AIR Lab Singapore  
**Development Phase**: Phase 1 Prototype (Proof of Concept)  
**Status**: Active Development  

For questions, feedback, or collaboration inquiries related to this proof-of-concept, please reach out through official AIR Lab channels.

---

## ⚖️ License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

Copyright © 2024 AIR Lab Singapore / GitHub, Inc.

---

## ⚠️ Disclaimer

**This is a proof-of-concept demonstration system and is NOT intended for operational use in live air traffic control environments.**

The platform is designed for research, development, and validation purposes only. All performance metrics, accuracy claims, and system capabilities are indicative and subject to change as development progresses.

---

## 🙏 Acknowledgments

- **AIR Lab Singapore** — Project sponsorship and domain expertise
- **EnterpriseSG** — Co-funding support
- **OpenSky Network** — Public ATC data resources
- **React & TypeScript Communities** — Open-source frameworks
- **Shadcn UI** — Component library
- **GitHub Spark** — Development platform

---

<div align="center">

**Built with ❤️ for Aviation Safety and Innovation**

[![GitHub](https://img.shields.io/badge/GitHub-Spark-black?style=for-the-badge&logo=github)](https://github.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-4.1-38bdf8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

</div>
