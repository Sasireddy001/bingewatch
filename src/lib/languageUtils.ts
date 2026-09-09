/**
 * Normalize language codes to full names
 * Converts ISO 639-1 language codes to full English names
 * Leaves full language names as-is (with proper capitalization)
 */

const LANGUAGE_MAP: Record<string, string> = {
  'en': 'English',
  'ko': 'Korean',
  'ja': 'Japanese',
  'zh': 'Chinese',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'it': 'Italian',
  'pt': 'Portuguese',
  'ru': 'Russian',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'tr': 'Turkish',
  'pl': 'Polish',
  'nl': 'Dutch',
  'sv': 'Swedish',
  'no': 'Norwegian',
  'da': 'Danish',
  'fi': 'Finnish',
  'el': 'Greek',
  'he': 'Hebrew',
  'th': 'Thai',
  'vi': 'Vietnamese',
  'id': 'Indonesian',
  'ms': 'Malay',
  'tl': 'Filipino',
  'uk': 'Ukrainian',
  'cs': 'Czech',
  'ro': 'Romanian',
  'hu': 'Hungarian',
  'bn': 'Bengali',
  'ta': 'Tamil',
  'te': 'Telugu',
  'mr': 'Marathi',
  'ur': 'Urdu',
  'fa': 'Persian',
};

export function normalizeLanguage(lang?: string): string {
  if (!lang) return '';
  
  // If it's already a full language name (not a 2-3 letter code), return as-is with proper capitalization
  if (lang.length > 3) {
    return lang.charAt(0).toUpperCase() + lang.slice(1).toLowerCase();
  }
  
  // Convert language code to full name
  const normalized = LANGUAGE_MAP[lang.toLowerCase()];
  return normalized || lang.charAt(0).toUpperCase() + lang.slice(1).toLowerCase();
}