/**
 * @fileOverview Integration checks for the single-text translate flow.
 *
 * To run:
 * 1. Ensure your .env file has a valid GOOGLE_GENAI_API_KEY.
 * 2. Run: `npm run test:translate`
 */

import { config } from 'dotenv';
import path from 'path';

config({ path: path.resolve(process.cwd(), '.env') });

import { translate } from '../translate-flow';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  const tests: { name: string; fn: () => Promise<void> }[] = [
    {
      name: 'should return original text if target language is English',
      async fn() {
        const input = { text: 'This is already English.', targetLanguage: 'en' as const };
        const result = await translate(input);
        assert(
          result.translatedText === input.text,
          `Expected "${input.text}", but got "${result.translatedText}"`
        );
      },
    },
    {
      name: 'should return original text for whitespace-only input',
      async fn() {
        const input = { text: ' ', targetLanguage: 'ru' as const };
        const result = await translate(input);
        assert(
          result.translatedText === input.text,
          `Expected whitespace text, but got "${result.translatedText}"`
        );
      },
    },
    {
      name: 'should translate English to Russian when API key is available',
      async fn() {
        const input = { text: 'Hello', targetLanguage: 'ru' as const };
        const result = await translate(input);
        assert(
          typeof result.translatedText === 'string' && result.translatedText.length > 0,
          `Expected a non-empty translation, but got "${result.translatedText}"`
        );
        assert(
          result.translatedText.toLowerCase() !== 'hello' ||
            /[А-Яа-яЁё]/.test(result.translatedText),
          `Expected Russian output for "Hello", but got "${result.translatedText}"`
        );
      },
    },
  ];

  console.log('--- Running Translation Flow Tests ---');
  if (!process.env.GOOGLE_GENAI_API_KEY) {
    console.error('\nERROR: GOOGLE_GENAI_API_KEY is not set in your .env file.');
    console.log('Please set it up to run these tests.');
    process.exit(1);
  }

  for (const test of tests) {
    try {
      await test.fn();
      console.log(`PASS: ${test.name}`);
      passed++;
    } catch (error) {
      console.error(`FAIL: ${test.name}`);
      if (error instanceof Error) {
        console.error(`   ${error.message}`);
      } else {
        console.error('   An unknown error occurred');
      }
      failed++;
    }
  }

  console.log('\n--- Test Summary ---');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log('--------------------');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
