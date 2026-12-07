'use server';
/**
 * @fileOverview Single-text translation helper built on the batch Genkit flow.
 * The live UI uses static i18next locale files; this flow remains available for
 * Genkit development and server-side translation of individual strings.
 */

import { translateBatch } from './translate-batch-flow';
import type { TranslateInput, TranslateOutput } from './translate-flow.types';

/**
 * Translate a single string to English or Russian.
 * Empty/whitespace input and English targets return the original text.
 */
export async function translate(input: TranslateInput): Promise<TranslateOutput> {
  const { text, targetLanguage } = input;

  if (!text || !text.trim() || targetLanguage === 'en') {
    return { translatedText: text };
  }

  const { translations } = await translateBatch({
    texts: [text],
    targetLanguage,
  });

  return {
    translatedText: translations[0] ?? text,
  };
}
