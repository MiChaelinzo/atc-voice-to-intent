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
  { code: 'en-NZ', name: 'English (New Zealand)', region: 'Oceania', speechCode: 'en-NZ' },
  { code: 'en-CA', name: 'English (Canada)', region: 'North America', speechCode: 'en-CA' },
  { code: 'en-IN', name: 'English (India)', region: 'South Asia', speechCode: 'en-IN' },
  { code: 'en-SG', name: 'English (Singapore)', region: 'Southeast Asia', speechCode: 'en-SG' },
  { code: 'en-IE', name: 'English (Ireland)', region: 'Europe', speechCode: 'en-IE' },
  { code: 'en-ZA', name: 'English (South Africa)', region: 'Africa', speechCode: 'en-ZA' },
  { code: 'en-PH', name: 'English (Philippines)', region: 'Southeast Asia', speechCode: 'en-PH' },
  { code: 'zh-CN', name: 'Chinese (Mandarin)', region: 'China', speechCode: 'zh-CN' },
  { code: 'zh-HK', name: 'Chinese (Cantonese)', region: 'Hong Kong', speechCode: 'zh-HK' },
  { code: 'zh-TW', name: 'Chinese (Taiwan)', region: 'Taiwan', speechCode: 'zh-TW' },
  { code: 'ja-JP', name: 'Japanese', region: 'Japan', speechCode: 'ja-JP' },
  { code: 'ko-KR', name: 'Korean', region: 'South Korea', speechCode: 'ko-KR' },
  { code: 'ar-SA', name: 'Arabic (Saudi Arabia)', region: 'Middle East', speechCode: 'ar-SA' },
  { code: 'ar-AE', name: 'Arabic (UAE)', region: 'Middle East', speechCode: 'ar-AE' },
  { code: 'ar-EG', name: 'Arabic (Egypt)', region: 'Middle East', speechCode: 'ar-EG' },
  { code: 'fr-FR', name: 'French (France)', region: 'France', speechCode: 'fr-FR' },
  { code: 'fr-CA', name: 'French (Canada)', region: 'North America', speechCode: 'fr-CA' },
  { code: 'fr-BE', name: 'French (Belgium)', region: 'Europe', speechCode: 'fr-BE' },
  { code: 'fr-CH', name: 'French (Switzerland)', region: 'Europe', speechCode: 'fr-CH' },
  { code: 'de-DE', name: 'German (Germany)', region: 'Germany', speechCode: 'de-DE' },
  { code: 'de-AT', name: 'German (Austria)', region: 'Austria', speechCode: 'de-AT' },
  { code: 'de-CH', name: 'German (Switzerland)', region: 'Switzerland', speechCode: 'de-CH' },
  { code: 'es-ES', name: 'Spanish (Spain)', region: 'Spain', speechCode: 'es-ES' },
  { code: 'es-MX', name: 'Spanish (Mexico)', region: 'Latin America', speechCode: 'es-MX' },
  { code: 'es-AR', name: 'Spanish (Argentina)', region: 'Latin America', speechCode: 'es-AR' },
  { code: 'es-CO', name: 'Spanish (Colombia)', region: 'Latin America', speechCode: 'es-CO' },
  { code: 'es-CL', name: 'Spanish (Chile)', region: 'Latin America', speechCode: 'es-CL' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', region: 'Brazil', speechCode: 'pt-BR' },
  { code: 'pt-PT', name: 'Portuguese (Portugal)', region: 'Portugal', speechCode: 'pt-PT' },
  { code: 'ru-RU', name: 'Russian', region: 'Russia', speechCode: 'ru-RU' },
  { code: 'it-IT', name: 'Italian', region: 'Italy', speechCode: 'it-IT' },
  { code: 'nl-NL', name: 'Dutch (Netherlands)', region: 'Netherlands', speechCode: 'nl-NL' },
  { code: 'nl-BE', name: 'Dutch (Belgium)', region: 'Belgium', speechCode: 'nl-BE' },
  { code: 'pl-PL', name: 'Polish', region: 'Poland', speechCode: 'pl-PL' },
  { code: 'tr-TR', name: 'Turkish', region: 'Turkey', speechCode: 'tr-TR' },
  { code: 'th-TH', name: 'Thai', region: 'Thailand', speechCode: 'th-TH' },
  { code: 'vi-VN', name: 'Vietnamese', region: 'Vietnam', speechCode: 'vi-VN' },
  { code: 'id-ID', name: 'Indonesian', region: 'Indonesia', speechCode: 'id-ID' },
  { code: 'ms-MY', name: 'Malay', region: 'Malaysia', speechCode: 'ms-MY' },
  { code: 'hi-IN', name: 'Hindi', region: 'India', speechCode: 'hi-IN' },
  { code: 'bn-IN', name: 'Bengali', region: 'India/Bangladesh', speechCode: 'bn-IN' },
  { code: 'ta-IN', name: 'Tamil', region: 'India/Sri Lanka', speechCode: 'ta-IN' },
  { code: 'te-IN', name: 'Telugu', region: 'India', speechCode: 'te-IN' },
  { code: 'sv-SE', name: 'Swedish', region: 'Sweden', speechCode: 'sv-SE' },
  { code: 'no-NO', name: 'Norwegian', region: 'Norway', speechCode: 'no-NO' },
  { code: 'da-DK', name: 'Danish', region: 'Denmark', speechCode: 'da-DK' },
  { code: 'fi-FI', name: 'Finnish', region: 'Finland', speechCode: 'fi-FI' },
  { code: 'el-GR', name: 'Greek', region: 'Greece', speechCode: 'el-GR' },
  { code: 'he-IL', name: 'Hebrew', region: 'Israel', speechCode: 'he-IL' },
  { code: 'cs-CZ', name: 'Czech', region: 'Czech Republic', speechCode: 'cs-CZ' },
  { code: 'hu-HU', name: 'Hungarian', region: 'Hungary', speechCode: 'hu-HU' },
  { code: 'ro-RO', name: 'Romanian', region: 'Romania', speechCode: 'ro-RO' },
  { code: 'uk-UA', name: 'Ukrainian', region: 'Ukraine', speechCode: 'uk-UA' },
]

export const ACCENT_PROFILES: AccentProfile[] = [
  {
    id: 'british',
    name: 'British English (RP)',
    region: 'United Kingdom',
    languageCode: 'en-GB',
    modelOptimizations: ['Non-rhotic R', 'Received Pronunciation', 'RP vowels'],
    commonChallenges: ['R-dropping', 'Short vowel distinctions']
  },
  {
    id: 'american',
    name: 'American English (General American)',
    region: 'United States',
    languageCode: 'en-US',
    modelOptimizations: ['Rhotic R', 'General American', 'T-flapping'],
    commonChallenges: ['Regional variations', 'Merged vowels']
  },
  {
    id: 'american-southern',
    name: 'American English (Southern)',
    region: 'US South',
    languageCode: 'en-US',
    modelOptimizations: ['Southern drawl', 'Monophthongization', 'Pin-pen merger'],
    commonChallenges: ['Vowel shifts', 'R-vocalization']
  },
  {
    id: 'american-northeastern',
    name: 'American English (Northeastern)',
    region: 'US Northeast',
    languageCode: 'en-US',
    modelOptimizations: ['Non-rhotic in some areas', 'Broad A', 'Short O'],
    commonChallenges: ['R-dropping patterns', 'Vowel variations']
  },
  {
    id: 'canadian',
    name: 'Canadian English',
    region: 'Canada',
    languageCode: 'en-CA',
    modelOptimizations: ['Canadian raising', 'Canadian shift', 'Eh usage'],
    commonChallenges: ['Vowel distinctions', 'About pronunciation']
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
    id: 'new-zealand',
    name: 'New Zealand English',
    region: 'New Zealand',
    languageCode: 'en-NZ',
    modelOptimizations: ['Kit/Dress merger', 'Centring diphthongs', 'Short I vowels'],
    commonChallenges: ['I/E distinction', 'Fish and chips effect']
  },
  {
    id: 'south-african',
    name: 'South African English',
    region: 'South Africa',
    languageCode: 'en-ZA',
    modelOptimizations: ['Afrikaans substrate', 'Kit-raising', 'Goose-fronting'],
    commonChallenges: ['Vowel quality', 'TH sounds', 'Final consonants']
  },
  {
    id: 'irish',
    name: 'Irish English',
    region: 'Ireland',
    languageCode: 'en-IE',
    modelOptimizations: ['Rhotic R', 'TH-stopping', 'Irish intonation'],
    commonChallenges: ['TH as T/D', 'Consonant patterns']
  },
  {
    id: 'scottish',
    name: 'Scottish English',
    region: 'Scotland',
    languageCode: 'en-GB',
    modelOptimizations: ['Scottish vowel length', 'Rhotic R', 'Post-vocalic R'],
    commonChallenges: ['Vowel distinctions', 'R-pronunciation']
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
    id: 'filipino',
    name: 'Filipino English',
    region: 'Philippines',
    languageCode: 'en-PH',
    modelOptimizations: ['Tagalog substrate', 'Clear syllables', 'F/P variations'],
    commonChallenges: ['F/P distinction', 'I/E confusion', 'Short vowels']
  },
  {
    id: 'cantonese',
    name: 'Cantonese-accented English',
    region: 'Hong Kong',
    languageCode: 'zh-HK',
    modelOptimizations: ['Tone transfer', 'Final consonant deletion', 'Chinese phonology'],
    commonChallenges: ['R/L distinction', 'Final clusters', 'Vowel length']
  },
  {
    id: 'mandarin',
    name: 'Mandarin-accented English',
    region: 'China',
    languageCode: 'zh-CN',
    modelOptimizations: ['Tone influence', 'Pinyin-based pronunciation', 'Syllable structure'],
    commonChallenges: ['R/L distinction', 'TH sounds', 'Final consonants']
  },
  {
    id: 'taiwanese',
    name: 'Taiwanese-accented English',
    region: 'Taiwan',
    languageCode: 'zh-TW',
    modelOptimizations: ['Mandarin substrate', 'Taiwanese influence', 'Tone patterns'],
    commonChallenges: ['R/L distinction', 'TH sounds', 'V/W distinction']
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
    id: 'arabic-gulf',
    name: 'Gulf Arabic English',
    region: 'Gulf States',
    languageCode: 'ar-SA',
    modelOptimizations: ['Emphatic consonants', 'Pharyngeal sounds', 'Arabic phonology'],
    commonChallenges: ['P/B distinction', 'Vowel quality', 'Stress timing']
  },
  {
    id: 'arabic-levantine',
    name: 'Levantine Arabic English',
    region: 'Levant',
    languageCode: 'ar-AE',
    modelOptimizations: ['Levantine features', 'Uvular R', 'Arabic substrate'],
    commonChallenges: ['P/B distinction', 'Vowel distinctions', 'TH sounds']
  },
  {
    id: 'arabic-egyptian',
    name: 'Egyptian Arabic English',
    region: 'Egypt',
    languageCode: 'ar-EG',
    modelOptimizations: ['Egyptian phonology', 'Glottal stop', 'G for J'],
    commonChallenges: ['P pronunciation', 'Vowel quality', 'Final clusters']
  },
  {
    id: 'french',
    name: 'French (France)',
    region: 'France',
    languageCode: 'fr-FR',
    modelOptimizations: ['French phonology', 'Nasal vowels', 'Liaison patterns'],
    commonChallenges: ['TH sounds', 'H-dropping', 'Final consonants']
  },
  {
    id: 'french-canadian',
    name: 'French Canadian',
    region: 'Quebec',
    languageCode: 'fr-CA',
    modelOptimizations: ['Quebec features', 'Affrication', 'Vowel shifts'],
    commonChallenges: ['Vowel quality', 'Consonant clusters']
  },
  {
    id: 'french-belgian',
    name: 'Belgian French',
    region: 'Belgium',
    languageCode: 'fr-BE',
    modelOptimizations: ['Belgian features', 'Clear pronunciation', 'Distinct numbers'],
    commonChallenges: ['Regional variations', 'Vowel length']
  },
  {
    id: 'german',
    name: 'German (Standard)',
    region: 'Germany',
    languageCode: 'de-DE',
    modelOptimizations: ['German phonology', 'Final devoicing', 'Stress patterns'],
    commonChallenges: ['TH sounds', 'W/V distinction', 'Vowel quality']
  },
  {
    id: 'german-austrian',
    name: 'Austrian German',
    region: 'Austria',
    languageCode: 'de-AT',
    modelOptimizations: ['Austrian features', 'Vowel quality', 'R-pronunciation'],
    commonChallenges: ['Regional variations', 'Vowel distinctions']
  },
  {
    id: 'german-swiss',
    name: 'Swiss German',
    region: 'Switzerland',
    languageCode: 'de-CH',
    modelOptimizations: ['Swiss features', 'CH sounds', 'Consonant variations'],
    commonChallenges: ['Dialect variations', 'Vowel shifts']
  },
  {
    id: 'spanish-castilian',
    name: 'Spanish (Castilian)',
    region: 'Spain',
    languageCode: 'es-ES',
    modelOptimizations: ['Castilian features', 'TH for C/Z', 'Distinct D'],
    commonChallenges: ['V/B distinction', 'Final S', 'Stress patterns']
  },
  {
    id: 'spanish-mexican',
    name: 'Mexican Spanish',
    region: 'Mexico',
    languageCode: 'es-MX',
    modelOptimizations: ['Mexican features', 'Weak S', 'Clear vowels'],
    commonChallenges: ['Consonant weakening', 'Stress timing']
  },
  {
    id: 'spanish-argentine',
    name: 'Argentine Spanish',
    region: 'Argentina',
    languageCode: 'es-AR',
    modelOptimizations: ['Rioplatense features', 'LL/Y as SH/ZH', 'Italian influence'],
    commonChallenges: ['Consonant variations', 'Intonation']
  },
  {
    id: 'portuguese-brazilian',
    name: 'Brazilian Portuguese',
    region: 'Brazil',
    languageCode: 'pt-BR',
    modelOptimizations: ['Brazilian features', 'Palatalization', 'Vowel reduction'],
    commonChallenges: ['Final consonants', 'Vowel quality']
  },
  {
    id: 'portuguese-european',
    name: 'European Portuguese',
    region: 'Portugal',
    languageCode: 'pt-PT',
    modelOptimizations: ['European features', 'Vowel reduction', 'Sibilants'],
    commonChallenges: ['Reduced vowels', 'Complex phonology']
  },
  {
    id: 'russian',
    name: 'Russian',
    region: 'Russia',
    languageCode: 'ru-RU',
    modelOptimizations: ['Palatalization', 'Vowel reduction', 'Hard/soft consonants'],
    commonChallenges: ['TH sounds', 'Articles', 'Stress patterns']
  },
  {
    id: 'italian',
    name: 'Italian',
    region: 'Italy',
    languageCode: 'it-IT',
    modelOptimizations: ['Clear syllables', 'Double consonants', 'Vowel quality'],
    commonChallenges: ['Consonant length', 'Vowel purity', 'Stress']
  },
  {
    id: 'dutch',
    name: 'Dutch (Netherlands)',
    region: 'Netherlands',
    languageCode: 'nl-NL',
    modelOptimizations: ['Dutch phonology', 'Guttural sounds', 'Diphthongs'],
    commonChallenges: ['TH sounds', 'W/V distinction', 'G pronunciation']
  },
  {
    id: 'dutch-belgian',
    name: 'Flemish (Belgian Dutch)',
    region: 'Belgium',
    languageCode: 'nl-BE',
    modelOptimizations: ['Flemish features', 'Softer G', 'French influence'],
    commonChallenges: ['Regional variations', 'Vowel distinctions']
  },
  {
    id: 'polish',
    name: 'Polish',
    region: 'Poland',
    languageCode: 'pl-PL',
    modelOptimizations: ['Polish phonology', 'Palatalization', 'Nasal vowels'],
    commonChallenges: ['TH sounds', 'W/V distinction', 'Complex clusters']
  },
  {
    id: 'turkish',
    name: 'Turkish',
    region: 'Turkey',
    languageCode: 'tr-TR',
    modelOptimizations: ['Vowel harmony', 'Agglutination', 'Clear pronunciation'],
    commonChallenges: ['TH sounds', 'Vowel length', 'Stress patterns']
  },
  {
    id: 'thai',
    name: 'Thai',
    region: 'Thailand',
    languageCode: 'th-TH',
    modelOptimizations: ['Tonal patterns', 'Syllable structure', 'Consonant clusters'],
    commonChallenges: ['R/L distinction', 'Final consonants', 'Consonant voicing']
  },
  {
    id: 'vietnamese',
    name: 'Vietnamese',
    region: 'Vietnam',
    languageCode: 'vi-VN',
    modelOptimizations: ['Tonal system', 'Vowel quality', 'Final consonants'],
    commonChallenges: ['Consonant clusters', 'TH sounds', 'Vowel length']
  },
  {
    id: 'indonesian',
    name: 'Indonesian',
    region: 'Indonesia',
    languageCode: 'id-ID',
    modelOptimizations: ['Clear syllables', 'Regular stress', 'Simple phonology'],
    commonChallenges: ['TH sounds', 'F/P distinction', 'Vowel reduction']
  },
  {
    id: 'malay',
    name: 'Malay/Malaysian',
    region: 'Malaysia',
    languageCode: 'ms-MY',
    modelOptimizations: ['Malay substrate', 'Final consonant reduction', 'Syllable timing'],
    commonChallenges: ['TH sounds', 'Final clusters', 'Vowel reduction']
  },
  {
    id: 'hindi',
    name: 'Hindi',
    region: 'North India',
    languageCode: 'hi-IN',
    modelOptimizations: ['Retroflex consonants', 'Aspirated stops', 'Devanagari influence'],
    commonChallenges: ['V/W distinction', 'TH sounds', 'Dental vs retroflex']
  },
  {
    id: 'bengali',
    name: 'Bengali',
    region: 'Bangladesh/West Bengal',
    languageCode: 'bn-IN',
    modelOptimizations: ['Bengali phonology', 'Retroflex sounds', 'Vowel quality'],
    commonChallenges: ['V/W/B distinctions', 'Consonant clusters']
  },
  {
    id: 'tamil',
    name: 'Tamil',
    region: 'Tamil Nadu/Sri Lanka',
    languageCode: 'ta-IN',
    modelOptimizations: ['Retroflex consonants', 'Pure vowels', 'Tamil substrate'],
    commonChallenges: ['Consonant distinctions', 'Vowel length']
  },
  {
    id: 'telugu',
    name: 'Telugu',
    region: 'Andhra Pradesh/Telangana',
    languageCode: 'te-IN',
    modelOptimizations: ['Dravidian features', 'Retroflex sounds', 'Clear vowels'],
    commonChallenges: ['Consonant variations', 'Stress patterns']
  },
  {
    id: 'swedish',
    name: 'Swedish',
    region: 'Sweden',
    languageCode: 'sv-SE',
    modelOptimizations: ['Pitch accent', 'Front rounded vowels', 'Sje-sound'],
    commonChallenges: ['TH sounds', 'Pitch patterns', 'Vowel quality']
  },
  {
    id: 'norwegian',
    name: 'Norwegian',
    region: 'Norway',
    languageCode: 'no-NO',
    modelOptimizations: ['Pitch accent', 'Retroflex sounds', 'Vowel quality'],
    commonChallenges: ['TH sounds', 'Pitch distinctions']
  },
  {
    id: 'danish',
    name: 'Danish',
    region: 'Denmark',
    languageCode: 'da-DK',
    modelOptimizations: ['Stød', 'Glottalization', 'Vowel reduction'],
    commonChallenges: ['TH sounds', 'Vowel quality', 'Consonant weakening']
  },
  {
    id: 'finnish',
    name: 'Finnish',
    region: 'Finland',
    languageCode: 'fi-FI',
    modelOptimizations: ['Vowel harmony', 'Consonant gradation', 'Long/short distinctions'],
    commonChallenges: ['TH sounds', 'Stress patterns', 'Consonant length']
  },
  {
    id: 'greek',
    name: 'Greek',
    region: 'Greece',
    languageCode: 'el-GR',
    modelOptimizations: ['Greek phonology', 'Stress accent', 'Fricative sounds'],
    commonChallenges: ['TH sounds', 'Vowel distinctions', 'Stress placement']
  },
  {
    id: 'hebrew',
    name: 'Hebrew',
    region: 'Israel',
    languageCode: 'he-IL',
    modelOptimizations: ['Semitic features', 'Guttural sounds', 'Emphatic consonants'],
    commonChallenges: ['TH sounds', 'W/V distinction', 'Vowel length']
  },
  {
    id: 'czech',
    name: 'Czech',
    region: 'Czech Republic',
    languageCode: 'cs-CZ',
    modelOptimizations: ['Palatalization', 'Vowel length', 'Consonant clusters'],
    commonChallenges: ['TH sounds', 'Vowel distinctions', 'R pronunciation']
  },
  {
    id: 'hungarian',
    name: 'Hungarian',
    region: 'Hungary',
    languageCode: 'hu-HU',
    modelOptimizations: ['Vowel harmony', 'Front rounded vowels', 'Agglutination'],
    commonChallenges: ['TH sounds', 'Stress patterns', 'Vowel length']
  },
  {
    id: 'romanian',
    name: 'Romanian',
    region: 'Romania',
    languageCode: 'ro-RO',
    modelOptimizations: ['Romance features', 'Trilled R', 'Diphthongs'],
    commonChallenges: ['TH sounds', 'Vowel quality', 'Stress placement']
  },
  {
    id: 'ukrainian',
    name: 'Ukrainian',
    region: 'Ukraine',
    languageCode: 'uk-UA',
    modelOptimizations: ['Palatalization', 'Vowel reduction', 'G pronunciation'],
    commonChallenges: ['TH sounds', 'Articles', 'Stress patterns']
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
          <SelectContent className="max-h-[400px]">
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
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Speech code: <span className="font-mono">{currentLanguage.speechCode}</span></span>
            <Badge variant="outline" className="text-xs">{currentLanguage.region}</Badge>
          </div>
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
          <SelectContent className="max-h-[400px]">
            {compatibleAccents.length > 0 ? (
              compatibleAccents.map(accent => (
                <SelectItem key={accent.id} value={accent.id}>
                  <div className="flex flex-col items-start">
                    <span>{accent.name}</span>
                    <span className="text-xs text-muted-foreground">{accent.region}</span>
                  </div>
                </SelectItem>
              ))
            ) : (
              <div className="p-4 text-sm text-muted-foreground text-center">
                No accent profiles available for this language
              </div>
            )}
          </SelectContent>
        </Select>
        {compatibleAccents.length > 1 && (
          <p className="text-xs text-muted-foreground">
            {compatibleAccents.length} accent profile{compatibleAccents.length !== 1 ? 's' : ''} available
          </p>
        )}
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
