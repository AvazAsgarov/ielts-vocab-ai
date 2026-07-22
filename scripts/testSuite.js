// Comprehensive Automated Test Suite for IELTS Vocab AI Application

import { generatePlainTextHomework } from '../src/utils/exportFormatter.js';
import { getApiKey, getTtsApiKey, getSelectedModel } from '../src/config/apiConfig.js';

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (!condition) {
    console.error(`❌ TEST FAILED: ${message}`);
    process.exit(1);
  } else {
    passedTests++;
    console.log(`✅ PASS: ${message}`);
  }
}

console.log('\n========================================');
console.log('🧪 RUNNING IELTS VOCAB TOOL TEST SUITE');
console.log('========================================\n');

// 1. TEST EXPORT FORMATTER OUTPUT (Clean Teacher Format)
console.log('--- Test Group 1: Homework Export Formatter ---');
const dummyPairs = [
  { wordId: 1, word: 'Congregate', defLetter: 'G', definition: 'G) To come together in a group' },
  { wordId: 2, word: 'Propensity', defLetter: 'O', definition: 'O) A natural tendency to behave in a particular way' }
];
const dummySentences = [
  { wordId: 1, word: 'Congregate', sentence: 'Students congregate outside the library.' },
  { wordId: 2, word: 'Propensity', sentence: 'He has a propensity to exaggerate.' }
];

const plainTextResult = generatePlainTextHomework('Matching Game # 1', dummyPairs, dummySentences);
assert(plainTextResult.includes('Matching Game # 1 - IELTS Homework'), 'Plain text contains title header');
assert(plainTextResult.includes('1. Congregate -> To come together in a group'), 'Plain text contains clean matching line without definition letter');
assert(plainTextResult.includes('1. [Congregate]: Students congregate outside the library.'), 'Plain text contains sentence 1');
assert(!plainTextResult.includes('Score:'), 'Plain text omits score line as requested');

// 2. TEST CONFIGURATION & DEFAULT MODEL
console.log('\n--- Test Group 2: API Config & Model Defaults ---');
assert(typeof getApiKey() === 'string', 'getApiKey returns a string');
assert(typeof getTtsApiKey() === 'string', 'getTtsApiKey returns a string');
assert(getSelectedModel() === 'gemini-2.5-flash', 'getSelectedModel defaults to gemini-2.5-flash');

console.log('\n========================================');
console.log(`🎉 ALL ${passedTests}/${totalTests} TESTS PASSED CLEANLY!`);
console.log('========================================\n');
