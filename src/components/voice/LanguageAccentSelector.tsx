import { Card } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Globe, User } from '@phosphor-icons/react'
import { useKV } from '@github/spark/hooks'

export interface LanguageConfig {
  code: string
  name: string
  region: string
  speechCode: string
}

export interface AccentProfile {
  id: string
  name: string
  region: string
  languageCode: string
  modelOptimizations: string[]
  commonChallenges: string[]
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  { code: 'en-US', name: 'English (US)', region: 'North America', speechCode: 'en-US' },
  { code: 'en-GB', name: 'English (UK)', region: 'United Kingdom', speechCode: 'en-GB' },
  { code: 'en-AU', name: 'English (Australia)', region: 'Oceania', speechCode: 'en-AU' },
  { code: 'en-IN', name: 'English (India)', region: 'South Asia', speechCode: 'en-IN' },
  { code: 'en-SG', name: 'English (Singapore)', region: 'Southeast Asia', speechCode: 'en-SG' },
  { code: 'zh-CN', name: 'Chinese (Mandarin)', region: 'China', speechCode: 'zh-CN' },
  { code: 'zh-HK', name: 'Chinese (Cantonese)', region: 'Hong Kong', speechCode: 'zh-HK' },
  { code: 'ja-JP', name: 'Japanese', region: 'Japan', speechCode: 'ja-JP' },
  { code: 'ko-KR', name: 'Korean', region: 'South Korea', speechCode: 'ko-KR' },
  { code: 'ar-SA', name: 'Arabic', region: 'Middle East', speechCode: 'ar-SA' },
  { code: 'fr-FR', name: 'French', region: 'France', speechCode: 'fr-FR' },
  { code: 'de-DE', name: 'German', region: 'Germany', speechCode: 'de-DE' },
  { code: 'es-ES', name: 'Spanish (Spain)', region: 'Spain', speechCode: 'es-ES' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', region: 'Brazil', speechCode: 'pt-BR' },
  { code: 'ru-RU', name: 'Russian', region: 'Russia', speechCode: 'ru-RU' },
]

export const ACCENT_PROFILES: AccentProfile[] = [
  {
    id: 'british',
    name: 'British English',
    region: 'United Kingdom',
    languageCode: 'en-GB',
    modelOptimizations: ['Non-rhotic R', 'Received Pronunciation', 'RP vowels'],
    commonChallenges: ['R-dropping', 'Short vowel distinctions']
  },
  {
    id: 'american',
    name: 'American English',
    region: 'United States',
    languageCode: 'en-US',
    modelOptimizations: ['Rhotic R', 'General American', 'T-flapping'],
    commonChallenges: ['Regional variations', 'Merged vowels']
  },
  {
    id: 'australian',
    name: 'Australian English',
    region: 'Australia',
    languageCode: 'en-AU',
    modelOptimizations: ['Vowel shifts', 'Final consonant reduction', 'Rising intonation'],
    commonChallenges: ['Vowel fronting', 'L-vocalization']
  },
  {
    id: 'indian',
    name: 'Indian English',
    region: 'South Asia',
    languageCode: 'en-IN',
    modelOptimizations: ['Retroflex consonants', 'Aspirated stops', 'Syllable timing'],
    commonChallenges: ['V/W distinction', 'TH sounds', 'Stress patterns']
  },
  {
    id: 'singaporean',
    name: 'Singaporean English',
    region: 'Southeast Asia',
    languageCode: 'en-SG',
    modelOptimizations: ['Final consonant reduction', 'Tone influence', 'Chinese substrate'],
    commonChallenges: ['L/R distinction', 'TH sounds', 'Vowel reduction']
  },
  {
    id: 'cantonese',
    name: 'Cantonese-accented English',
    region: 'Hong Kong',
    languageCode: 'en-HK',
    modelOptimizations: ['Tone transfer', 'Final consonant deletion', 'Chinese phonology'],
    commonChallenges: ['R/L distinction', 'Final clusters', 'Vowel length']
  },
  {
    id: 'mandarin',
    name: 'Mandarin-accented English',
    region: 'China',
    languageCode: 'en-CN',
    modelOptimizations: ['Tone influence', 'Pinyin-based pronunciation', 'Syllable structure'],
    commonChallenges: ['R/L distinction', 'TH sounds', 'Final consonants']
  },
  {
    id: 'middle-eastern',
    name: 'Middle Eastern English',
    region: 'Middle East',
    languageCode: 'ar-SA',
    modelOptimizations: ['Emphatic consonants', 'Pharyngeal sounds', 'Arabic phonology'],
    commonChallenges: ['P/B distinction', 'Vowel quality', 'Stress timing']
  },
  {
    id: 'malaysian',
    name: 'Malaysian English',
    region: 'Malaysia',
    languageCode: 'en-MY',
    modelOptimizations: ['Malay substrate', 'Final consonant reduction', 'Syllable timing'],
    commonChallenges: ['TH sounds', 'Final clusters', 'Vowel reduction']
  },
  {
    id: 'japanese',
    name: 'Japanese-accented English',
    region: 'Japan',
    languageCode: 'ja-JP',
    modelOptimizations: ['Mora timing', 'Vowel insertion', 'Limited consonant clusters'],
    commonChallenges: ['R/L distinction', 'TH sounds', 'Final consonants']
  },
  {
    id: 'korean',
    name: 'Korean-accented English',
    region: 'South Korea',
    languageCode: 'ko-KR',
    modelOptimizations: ['Fortis/Lenis distinction', 'Vowel harmony influence', 'Final obstruent neutralization'],
    commonChallenges: ['F/P distinction', 'TH sounds', 'Final clusters']
  },
  {
    id: 'french',
    name: 'French-accented English',
    region: 'France',
    languageCode: 'fr-FR',
    modelOptimizations: ['French phonology', 'Nasal vowels', 'Liaison patterns'],
    commonChallenges: ['TH sounds', 'H-dropping', 'Final consonants']
  },
  {
    id: 'german',
    name: 'German-accented English',
    region: 'Germany',
    languageCode: 'de-DE',
    modelOptimizations: ['German phonology', 'Final devoicing', 'Stress patterns'],
    commonChallenges: ['TH sounds', 'W/V distinction', 'Vowel quality']
  },
  {
    id: 'spanish',
    name: 'Spanish-accented English',
    region: 'Spain/Latin America',
    languageCode: 'es-ES',
    modelOptimizations: ['Spanish phonology', 'Syllable timing', 'Clear vowels'],
    commonChallenges: ['V/B distinction', 'TH sounds', 'Initial clusters']
  },
]

interface LanguageAccentSelectorProps {
  disabled?: boolean
}

export default function LanguageAccentSelector({ disabled = false }: LanguageAccentSelectorProps) {
  const [selectedLanguage = 'en-US', setSelectedLanguage] = useKV<string>('atc-language-preference', 'en-US')
  const [selectedAccent = 'american', setSelectedAccent] = useKV<string>('atc-accent-profile', 'american')

  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)
  const currentAccent = ACCENT_PROFILES.find(a => a.id === selectedAccent)

  const compatibleAccents = ACCENT_PROFILES.filter(accent => 
    accent.languageCode === selectedLanguage || 
    accent.languageCode.startsWith(selectedLanguage.split('-')[0])
  )

  const handleLanguageChange = (newLanguage: string) => {
    setSelectedLanguage(newLanguage)
    
    const defaultAccent = ACCENT_PROFILES.find(a => a.languageCode === newLanguage)
    if (defaultAccent) {
      setSelectedAccent(defaultAccent.id)
    }
  }

  return (
    <Card className="p-6 space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Globe size={20} weight="bold" className="text-accent" />
          <h3 className="font-semibold">Language & Accent Configuration</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Configure speech recognition for regional variations and accents
        </p>
      </div>

      <Separator />

      <div className="space-y-2">
        <label className="text-sm font-medium">Primary Language</label>
        <Select 
          value={selectedLanguage} 
          onValueChange={handleLanguageChange}
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SUPPORTED_LANGUAGES.map(lang => (
              <SelectItem key={lang.code} value={lang.code}>
                <div className="flex items-center justify-between w-full gap-3">
                  <span>{lang.name}</span>
                  <span className="text-xs text-muted-foreground">{lang.region}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {currentLanguage && (
          <p className="text-xs text-muted-foreground">
            Speech code: <span className="font-mono">{currentLanguage.speechCode}</span>
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium flex items-center gap-2">
          <User size={16} weight="fill" />
          Accent Profile
        </label>
        <Select 
          value={selectedAccent} 
          onValueChange={setSelectedAccent}
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {compatibleAccents.map(accent => (
              <SelectItem key={accent.id} value={accent.id}>
                <div className="flex flex-col items-start">
                  <span>{accent.name}</span>
                  <span className="text-xs text-muted-foreground">{accent.region}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {currentAccent && (
        <div className="p-4 bg-muted/30 border border-border rounded-lg space-y-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Model Optimizations</p>
            <div className="flex flex-wrap gap-2">
              {currentAccent.modelOptimizations.map((opt, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {opt}
                </Badge>
              ))}
            </div>
          </div>
          
          <Separator className="bg-border/50" />
          
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Common Recognition Challenges</p>
            <div className="flex flex-wrap gap-2">
              {currentAccent.commonChallenges.map((challenge, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {challenge}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
