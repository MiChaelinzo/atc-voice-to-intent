# AIR Lab - ATC Voice Command Recognition & Translation Platform

A proof-of-concept demonstration platform for accent-agnostic voice recognition and command translation in Air Traffic Control environments, showcasing the transformation of voice communications into structured, actionable data.

**Experience Qualities**:
1. **Precise** - Every command interpretation is presented with clear confidence scoring and uncertainty flagging, reflecting the zero-tolerance approach required in safety-critical ATC operations
2. **Technical** - The interface prioritizes data density, operational clarity, and professional presentation suitable for aviation domain experts and technical stakeholders
3. **Transparent** - All recognition processes, confidence levels, and extracted intents are fully visible, supporting explainability and trust in AI-driven decision support

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This is a sophisticated domain-specific application that demonstrates multi-stage AI processing: speech recognition, phraseology parsing, intent extraction, and structured command translation. It requires multiple interconnected views (voice input, real-time transcription, command extraction, analytics dashboard) and manages complex state including audio processing, confidence scoring, command history, and performance metrics.

## Essential Features

### Welcome & Onboarding Experience
- **Functionality**: Multi-step welcome flow introducing platform capabilities with authentication (login/signup) or guest access option
- **Purpose**: Provides professional onboarding experience for new users, establishes platform context, and enables user account management with persistent sessions
- **Trigger**: First-time platform access or when user clicks "Sign In" from header menu
- **Progression**: Welcome screen with platform overview and statistics → Platform capabilities showcase with 5 key features → Authentication screen (login or signup with role selection) → Skip option available at any step → Main platform access with user session
- **Success criteria**: Smooth animated transitions between steps, clear value proposition communication, functional login/signup with form validation, persistent user sessions using useKV, role-based user profiles (Controller, Supervisor, Analyst, Researcher, Developer, Admin), demo credentials provided, and easy skip-to-platform option for guest users

### Voice Input & Transcription
- **Functionality**: Supports real-time ATC voice communication processing with both VHF and HF channel characteristics, multiple language selection, and accent-specific recognition profiles
- **Purpose**: Demonstrates the core speech-to-text capability with accent-agnostic recognition across diverse languages and regional variations
- **Trigger**: User selects language, accent profile, and communication channel type, then initiates voice input through recording or live speech-to-text
- **Progression**: Select language/accent profile → Select channel (VHF/HF) → Choose input mode (recording/speech-to-text/simulate) → Input ATC communication → Real-time transcription appears → Confidence score displayed → Audio quality indicators shown
- **Success criteria**: Transcription appears with appropriate language-specific processing, confidence scores reflect channel quality and accent detection, and ICAO phraseology is correctly captured across multiple languages

### Command & Intent Extraction
- **Functionality**: Parses transcribed speech to identify ATC commands and extract structured intent (clearances, instructions, requests)
- **Purpose**: Demonstrates the transformation of natural language into machine-readable ATM data structures
- **Trigger**: Transcription completion triggers automatic intent extraction
- **Progression**: Transcription complete → NLP parsing initiated → Command type identified → Parameters extracted → Structured data output generated → Confidence scoring applied
- **Success criteria**: Commands are correctly categorized (altitude clearance, heading instruction, frequency change, etc.), all parameters are extracted with appropriate data types, and low-confidence elements are flagged

### Confidence Scoring & Uncertainty Handling
- **Functionality**: Provides granular confidence metrics for every aspect of recognition and interpretation
- **Purpose**: Ensures false positives are minimized and ambiguous inputs are explicitly flagged rather than forced
- **Trigger**: Applied automatically to all transcription and extraction processes
- **Progression**: Recognition complete → Confidence calculated → Threshold evaluation → High-confidence displayed normally → Low-confidence flagged with warning → Ambiguous sections highlighted
- **Success criteria**: Clear visual distinction between confidence levels, explicit warnings for sub-threshold interpretations, and user ability to review flagged sections

### Performance Analytics Dashboard
- **Functionality**: Displays aggregate metrics across processed communications including accuracy by channel type, accent handling, and command type distribution
- **Purpose**: Demonstrates system performance validation and supports evaluation against technical benchmarks
- **Trigger**: Accessible via navigation, updates with each processed communication
- **Progression**: Navigate to analytics → View performance metrics → Filter by channel/accent/command type → Examine confidence distribution → Review error patterns
- **Success criteria**: Clear visualization of key performance indicators, ability to track progress toward 70% accuracy benchmark, and identification of challenging scenarios

### Command History & Replay
- **Functionality**: Maintains searchable log of all processed communications with ability to review transcriptions and extracted intents
- **Purpose**: Supports analysis, training dataset creation, and system behavior evaluation
- **Trigger**: Automatic logging of all processed inputs, user-initiated search and replay
- **Progression**: Communication processed → Logged with timestamp → User searches history → Selects entry → Reviews full transcription and extraction → Examines confidence scores
- **Success criteria**: Complete audit trail of all processing, searchable by multiple criteria, and ability to export for analysis

### Batch Processing
- **Functionality**: Upload and process multiple audio files simultaneously with queue management and progress tracking
- **Purpose**: Enables efficient processing of large audio datasets for training, validation, and bulk analysis
- **Trigger**: User uploads multiple audio files and initiates batch processing
- **Progression**: Select channel type → Upload audio files → Files queued → Process batch (with pause/resume) → View results → Export processed data
- **Success criteria**: Handles multiple files efficiently, shows individual file progress, allows pause/resume, displays batch statistics, and integrates results into command history

### Advanced Filtering & Search
- **Functionality**: Multi-criteria filtering of command history with text search, channel type, accent, confidence levels, command types, and quality flags
- **Purpose**: Enables rapid identification of specific communications for review, analysis, or quality assurance workflows
- **Trigger**: User accesses search interface and applies filter criteria
- **Progression**: Navigate to search → Set filter criteria → View filtered results → Export filtered data as CSV/JSON
- **Success criteria**: Real-time filtering, multiple simultaneous filters, export capability, and clear indication of active filters and result counts

### Quality Assurance Workflow
- **Functionality**: Dedicated review queue for flagged communications with approve/reject/correct actions, notes, and correction tracking
- **Purpose**: Ensures data quality by enabling systematic review of low-confidence communications and creation of corrected training data
- **Trigger**: Flagged communications automatically enter QA queue, reviewers access QA dashboard
- **Progression**: Navigate to QA → Review flagged communication → Approve as-is, Correct transcription, or Reject → Add notes → Submit review → Move to next → View review history
- **Success criteria**: Clear review queue management, ability to correct transcriptions, comprehensive review statistics, and audit trail of all QA actions

### Real-Time Performance Monitoring
- **Functionality**: Advanced system health dashboard with real-time tracking of CPU usage, memory allocation, API latency, recognition latency, error rates, and average confidence levels. Features include configurable alert thresholds with persistence, comprehensive alert history tracking, metrics data export, health scoring algorithm, and multiple visualization tabs
- **Purpose**: Provides operational visibility into system performance with proactive alerting when metrics exceed defined thresholds, comprehensive historical analysis, and data export capabilities for SLA monitoring and reporting
- **Trigger**: Automatic monitoring begins on dashboard access with configurable update intervals (1s, 2s, 5s, 10s). Metrics and alert history persist between sessions using useKV
- **Progression**: Navigate to Monitor → View system health overview with health score → Monitor real-time metrics across Overview/Metrics/History tabs → Observe animated trend graphs → Receive toast notifications for threshold alerts → Adjust configurable alert thresholds (persisted) → Export performance data as JSON → Review alert history with resolved/active status → Clear history as needed
- **Success criteria**: Real-time metric updates with configurable intervals, visual health indicators (healthy/warning/critical) with calculated health score (0-100), six configurable thresholds persisted between sessions, animated toast alerts for threshold violations with auto-resolution detection, historical trend visualization with SVG sparklines, alert history with 100-item limit and resolved status tracking, metrics history with 1000-item limit, JSON export functionality, three-tab interface (Overview/Metrics/History), and ability to pause/resume monitoring with status persistence

### Export & Reporting Center
- **Functionality**: Comprehensive data export system supporting multiple formats (JSON, CSV, TXT) with configurable content filters, field selection, channel type filtering, confidence level filtering, and date range selection. Includes export preview, quick action presets, and detailed summary statistics
- **Purpose**: Enables users to export processed communication data for external analysis, reporting, compliance documentation, training dataset creation, and integration with other systems
- **Trigger**: User navigates to Export tab and configures export parameters
- **Progression**: Navigate to Export → Configure format (JSON/CSV/TXT) → Select content to include (metadata, transcriptions, commands) → Apply filters (channel, confidence, date range) → Preview export summary → Execute export with one-click → Download file
- **Success criteria**: Support for three export formats with format-specific optimizations, granular content selection, multi-criteria filtering with live preview of record counts, quick action presets for common export scenarios, proper data formatting and encoding for each format type, and successful file download

### Training Mode & Command Library
- **Functionality**: Interactive training system with 6+ structured training modules across multiple ATC command categories (Altitude Clearances, Heading Instructions, Position Reports, Frequency Changes, Radar Contact). Each module includes difficulty levels (Beginner, Intermediate, Advanced), hints system, common mistakes guidance, and answer validation with scoring
- **Purpose**: Provides hands-on practice for ATC command recognition and extraction, helping users understand ICAO phraseology, command types, parameter extraction, and system capabilities through structured learning paths
- **Trigger**: User navigates to Training tab and selects a module to practice
- **Progression**: Navigate to Training → View progress dashboard (overall progress %, accuracy rate, completed modules) → Filter modules by category or difficulty → Select module → Read ATC phraseology → Submit answer identifying command type and parameters → Receive instant feedback → View hints if needed → See correct answer with common mistakes → Track accuracy per module → Practice again or move to next module
- **Success criteria**: Six training modules covering major command types, three difficulty levels with appropriate complexity, hint system to guide learning, answer validation with correctness checking, per-module accuracy tracking persisted between sessions, overall progress visualization, filtering by category and difficulty, detailed answer explanations with common mistakes, and ability to retry modules for improved scores

### Dialect-Specific Training Datasets
- **Functionality**: Comprehensive dataset management system for accent-specific ATC training samples. Features 12+ preset training samples across major dialects (British, American, Indian, Singaporean, Australian, Cantonese, Japanese, French, Gulf Arabic, German, Mandarin, Korean). Includes dataset browsing with filtering by accent/difficulty/search, custom dataset upload with full metadata, recognition testing with performance tracking, and JSON export capabilities. Displays coverage statistics, quality metrics, and per-dialect performance analytics
- **Purpose**: Enables systematic collection, management, and validation of dialect-specific training data to improve accent recognition accuracy. Supports both preset curated samples and user-contributed custom datasets. Provides performance tracking to identify accent-specific recognition challenges and optimize model training
- **Trigger**: User navigates to Training tab → Dialect Datasets subtab
- **Progression**: View dataset overview (total samples, dialect coverage %, verified samples, avg quality) → Browse Datasets: Search/filter samples by accent or difficulty → View detailed sample cards with phraseology, transcription, command type, quality metrics → Test Recognition on samples to validate performance → Performance tracked per dialect → Upload: Add custom training samples with accent selection, phraseology input, transcription, command type, difficulty level → View contribution guidelines → Performance: Review per-dialect statistics showing sample counts, quality scores, verified percentages, recognition accuracy, test statistics, model optimizations, and common challenges → Export filtered datasets as JSON for external use
- **Success criteria**: 12+ preset samples covering major global dialects, ability to add custom samples with full metadata, search and filter functionality across accents/difficulty/text, recognition testing with simulated confidence scoring, per-accent performance metrics persisted between sessions (total samples, correct recognitions, average confidence, last tested), dataset statistics showing coverage across 50+ accent profiles, quality indicators and verification status, JSON export with configurable filters, contribution guidelines for data quality, and mobile-responsive dataset cards

### AI Chatbot Assistant
- **Functionality**: Interactive AI-powered chatbot with text messaging, voice recording, and file upload capabilities (images, videos, documents). Supports drag-and-drop file uploads, voice message recording through browser microphone, real-time message streaming, and persistent chat history. Handles multiple file types including images (JPG, PNG, GIF), videos (MP4, WebM), and documents (PDF, DOC, TXT, JSON, CSV) with 10MB file size limit
- **Purpose**: Provides on-demand expert assistance for ATC operations, ICAO phraseology questions, command structure explanations, system guidance, and file analysis. Acts as an intelligent knowledge base and interactive learning companion for aviation communications
- **Trigger**: User navigates to Chat tab and begins conversation by typing message, recording voice, or uploading files
- **Progression**: Navigate to Chat → View welcome message with assistant capabilities → Type question or upload files → Attach files via paperclip button or drag-drop → Record voice message via microphone button → Send message → Assistant processes with "Thinking..." indicator → Receive detailed AI-generated response → Continue conversation with context awareness → Clear chat history when needed → Messages persist between sessions
- **Success criteria**: Real-time AI responses from GPT-4o with aviation expertise, successful voice recording and playback, file uploads with preview (images/videos visible inline), 10MB file size validation, attachment management with removal capability, persistent chat history using useKV, auto-scrolling to newest messages, keyboard shortcuts (Enter to send, Shift+Enter for new line), error handling with user-friendly toasts, and responsive mobile-friendly layout

### User Profile & Session Management
- **Functionality**: Persistent user authentication with profile management, role-based access, and session tracking displayed in header dropdown menu
- **Purpose**: Enables personalized platform experience, tracks user activity, supports role-specific features, and maintains secure authentication state across sessions
- **Trigger**: User logs in via welcome page or clicks profile menu in header
- **Progression**: Login/signup via onboarding → User session established → Profile info displayed in header (name, email, role) → Access profile dropdown → View session details → Sign out option → Session cleared
- **Success criteria**: User data persists between sessions using useKV, profile dropdown shows complete user info, sign-out clears session and returns to welcome page, demo user pre-seeded on first app load, and guest mode available without authentication


## Edge Case Handling

- **Multiple Language Support** - System provides configuration for 15+ languages including English variants (US, UK, AU, IN, SG), Asian languages (Mandarin, Cantonese, Japanese, Korean), European languages (French, German, Spanish, Portuguese, Russian), and Arabic
- **Accent Profile Management** - Detailed accent profiles with phonological optimizations and recognition challenges for each regional variant, including specific handling for common pronunciation variations
- **Degraded Audio Quality** - System explicitly reports when audio quality falls below operational thresholds and adjusts confidence scoring accordingly
- **Non-Standard Phraseology** - Flags deviations from ICAO standard phraseology and provides interpretation with reduced confidence
- **Overlapping Speech** - Detects and flags communications with multiple simultaneous speakers
- **Incomplete Transmissions** - Identifies and marks partial or interrupted communications
- **High Background Noise** - Applies noise filtering and adjusts recognition parameters, with explicit quality warnings
- **Ambiguous Commands** - Highlights multiple possible interpretations and requests clarification rather than forcing a single output
- **Cross-Language Recognition** - Handles code-switching and mixed-language communications common in multilingual airspace

## Design Direction

The design should evoke the precision, reliability, and technical sophistication of aviation systems. It must feel like a professional aviation tool—confident, data-dense, and purpose-built for experts. The aesthetic should balance high-tech modernity with operational clarity, avoiding consumer-friendly softness in favor of authoritative technical presence. Users should immediately recognize this as a serious, safety-critical system designed for aviation professionals.

## Color Selection

The color scheme draws inspiration from aviation displays, radar systems, and technical cockpit interfaces—emphasizing clarity, hierarchy, and operational focus.

- **Primary Color**: `oklch(0.35 0.15 240)` - Deep aviation blue that communicates authority, precision, and technical competence, reminiscent of radar displays and flight deck systems
- **Secondary Colors**: 
  - `oklch(0.25 0.08 240)` - Darker blue for surfaces and containers
  - `oklch(0.20 0.05 240)` - Near-black blue for background, providing depth and focus
- **Accent Color**: `oklch(0.75 0.20 140)` - Bright technical green for high-confidence indicators, successful operations, and active states (inspired by aviation "go" signals and radar returns)
- **Warning/Caution Colors**:
  - `oklch(0.70 0.20 50)` - Amber for medium confidence and caution states
  - `oklch(0.60 0.22 30)` - Red-orange for low confidence and critical warnings
- **Foreground/Background Pairings**:
  - Background `oklch(0.20 0.05 240)`: Foreground `oklch(0.95 0.02 240)` - Ratio 15.8:1 ✓
  - Primary `oklch(0.35 0.15 240)`: Foreground `oklch(0.98 0.01 240)` - Ratio 8.2:1 ✓
  - Accent `oklch(0.75 0.20 140)`: Background `oklch(0.20 0.05 240)` - Ratio 8.5:1 ✓
  - Amber `oklch(0.70 0.20 50)`: Background `oklch(0.20 0.05 240)` - Ratio 7.1:1 ✓
  - Warning `oklch(0.60 0.22 30)`: Foreground `oklch(0.98 0.01 240)` - Ratio 5.8:1 ✓

## Font Selection

Typography should convey technical precision and operational clarity, balancing modern aviation system aesthetics with excellent readability for dense data displays.

- **Primary Font**: Space Grotesk - A geometric sans-serif with technical character and excellent legibility, suitable for headings, labels, and command displays
- **Data/Monospace Font**: JetBrains Mono - A developer-grade monospace font for structured data, transcriptions, and technical readouts

**Typographic Hierarchy**:
- H1 (Section Headers): Space Grotesk Bold / 24px / -0.02em letter spacing / 1.2 line height
- H2 (Subsection Headers): Space Grotesk SemiBold / 18px / -0.01em letter spacing / 1.3 line height
- H3 (Card Titles): Space Grotesk Medium / 16px / normal letter spacing / 1.4 line height
- Body (UI Labels): Space Grotesk Regular / 14px / normal letter spacing / 1.5 line height
- Small (Metadata): Space Grotesk Regular / 12px / normal letter spacing / 1.5 line height
- Monospace (Data): JetBrains Mono Regular / 13px / normal letter spacing / 1.6 line height
- Command Output: JetBrains Mono Medium / 14px / 0.01em letter spacing / 1.5 line height

## Animations

Animations should be purposeful and technical, reflecting the precision of aviation systems—avoid playful or decorative motion. Confidence indicators should pulse subtly when processing. Command cards should slide in with authority when extracted. Transitions between views should be swift and decisive (200-250ms) rather than leisurely. Loading states should use linear progress indicators reminiscent of radar sweeps. Error states should draw attention through subtle border highlighting and color shifts rather than dramatic motion.

## Component Selection

- **Components**: 
  - **Card** - For transcription display, extracted command output, and metrics panels (with custom border treatment using accent colors)
  - **Badge** - For confidence scores, command types, and channel indicators (custom colored variants)
  - **Tabs** - For switching between Voice Input, Analytics, and History views
  - **Progress** - For real-time transcription progress and confidence visualization
  - **Separator** - For dividing sections within dense data displays
  - **Button** - For primary actions (Start Recording, Process Command) with variant="default" for primary and variant="outline" for secondary
  - **ScrollArea** - For command history and long transcription displays
  - **Table** - For structured command parameter display and analytics metrics
  - **Alert** - For confidence warnings and system notifications (custom colored for warning levels)
  - **Select** - For channel type selection (VHF/HF) and accent simulation options
  
- **Customizations**: 
  - Custom confidence visualization component combining Progress with color-coded segments
  - Real-time waveform display using canvas for audio input visualization
  - Command structure tree component for displaying hierarchical intent extraction
  - Radar-inspired circular performance metric displays using SVG
  
- **States**: 
  - Buttons: Default with subtle blue gradient, hover with brightness increase, active with scale(0.98), disabled with 50% opacity
  - Inputs: Default with border-input, focus with ring-accent and border-accent, error state with border-destructive
  - Cards: Default with subtle border, hover with border-accent/50 for interactive cards, selected with border-accent
  - Badges: Confidence-based coloring (high=accent, medium=amber, low=warning), with subtle background tint
  
- **Icon Selection**: 
  - Microphone/WaveformIcon for voice input
  - CheckCircle for high confidence
  - WarningCircle/WarningOctagon for medium/low confidence
  - Radio for channel indicators
  - ChartBar/ChartLine for analytics
  - ClockCounterClockwise for history
  - Airplane/AirplaneTilt for aviation context
  - Target for command targeting
  
- **Spacing**: 
  - Card padding: p-6 for main content, p-4 for compact panels
  - Section gaps: gap-6 for major sections, gap-4 for related groups, gap-2 for inline elements
  - Grid layouts: grid gap-4 for card grids
  - Stack spacing: space-y-4 for form elements, space-y-2 for compact lists
  
- **Mobile**: 
  - Single-column layout with full-width cards below 768px
  - Tab navigation converts to full-width stacked buttons
  - Confidence visualizations stack vertically on mobile
  - Table displays convert to card-based layouts with key data prioritized
  - Analytics charts resize to full width with adjusted aspect ratios
  - Command history items expand to show full details on tap rather than hover
