/**
 * @fileOverview Type definitions for the single-text translation flow.
 * Languages match the live bilingual UI (English / Russian).
 */
import { z } from 'genkit';

export const TranslateInputSchema = z.object({
  text: z.string().describe('The text to translate.'),
  targetLanguage: z
    .enum(['en', 'ru'])
    .describe('The target language code used by the application.'),
});
export type TranslateInput = z.infer<typeof TranslateInputSchema>;

export const TranslateOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateOutput = z.infer<typeof TranslateOutputSchema>;
