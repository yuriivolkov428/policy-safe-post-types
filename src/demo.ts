/**
 * ============================================================================
 * COMPILE-TIME VERIFICATION DEMO
 * ============================================================================
 * 
 * This file demonstrates the compile-time type safety features.
 * Run: npx tsx src/demo.ts
 * 
 * Hover over types in your IDE to see compile-time verification results!
 */

import type {
  SafePost,
  TwitterSafe,
  InstagramSafe,
  Contains,
  StringLength,
  VerifyPost,
  Violation,
  PolicyError
} from './types/core.js';

import type {
  VerifyTwitterPost,
  VerifyInstagramPost,
  VerifyAllPlatforms,
  IsSafeForAllPlatforms
} from './types/policies.js';

import {
  validateTwitterPost,
  validateAllPlatforms,
  isTwitterSafe,
  assertTwitterSafe,
  PolicyViolationError
} from './validators/runtime.js';

// ============================================================================
// PART 1: COMPILE-TIME TYPE VERIFICATION
// ============================================================================

console.log('\n🔧 COMPILE-TIME TYPE VERIFICATION DEMO\n');
console.log('=' .repeat(60));

// These are evaluated at COMPILE TIME by TypeScript's type system.
// Hover over each type to see the result in your IDE!

// ✅ Safe post examples
type Safe1 = VerifyTwitterPost<'Hello world! This is a safe post.'>;
//   ^? SafePost<'Twitter'>

type Safe2 = VerifyTwitterPost<'Building amazing things with TypeScript!'>;
//   ^? SafePost<'Twitter'>

type Safe3 = VerifyInstagramPost<'Check out this beautiful sunset 🌅 #photography'>;
//   ^? SafePost<'Instagram'>

// ❌ Unsafe post examples - these produce Violation types at compile time!
type Unsafe1 = VerifyTwitterPost<'This post contains hate speech'>;
//   ^? Violation<'Post contains forbidden word: "hate"'>

type Unsafe2 = VerifyTwitterPost<'Click here for a scam offer!'>;
//   ^? Violation<'Post contains forbidden word: "scam"'>

type Unsafe3 = VerifyInstagramPost<'Promoting violence against others'>;
//   ^? Violation<'Post contains forbidden word: "violence"'>

// Cross-platform verification
type CrossPlatform = VerifyAllPlatforms<'A universal safe message!'>;
//   ^? { twitter: SafePost<'Twitter'>; instagram: SafePost<'Instagram'>; ... }

type AllPlatformsSafe = IsSafeForAllPlatforms<'Hello everyone!'>;
//   ^? true

type NotAllSafe = IsSafeForAllPlatforms<'This has hate in it'>;
//   ^? false

// ============================================================================
// PART 2: TYPE-LEVEL STRING OPERATIONS
// ============================================================================

// Contains check
type HasHello = Contains<'Hello World', 'Hello'>;  // true
type NoHello = Contains<'Goodbye World', 'Hello'>;  // false

// String length at type level (for short strings)
type Len5 = StringLength<'Hello'>;  // 5
type Len11 = StringLength<'Hello World'>;  // 11

// ============================================================================
// PART 3: RUNTIME VALIDATION WITH TYPE GUARDS
// ============================================================================

console.log('\n🛡️ RUNTIME VALIDATION DEMO\n');
console.log('=' .repeat(60));

// Example 1: Safe content
const safeContent = 'Excited to share my new project! 🚀';
console.log(`\n📝 Testing: "${safeContent}"`);

if (isTwitterSafe(safeContent)) {
  // TypeScript now knows this is TwitterSafe
  const post: TwitterSafe = safeContent;
  console.log('✅ Content is safe for Twitter');
  console.log(`   Type narrowed to: TwitterSafe`);
} else {
  console.log('❌ Content violates Twitter policy');
}

// Example 2: Unsafe content
const unsafeContent = 'This message promotes hate and violence';
console.log(`\n📝 Testing: "${unsafeContent}"`);

if (isTwitterSafe(unsafeContent)) {
  console.log('✅ Content is safe');
} else {
  console.log('❌ Content violates policy');
}

// Example 3: Full validation with details
console.log('\n📊 DETAILED VALIDATION RESULTS\n');
console.log('-'.repeat(60));

const testPosts = [
  'Hello world! Check out my new blog post.',
  'This is spam spam spam click here now!',
  'Great news everyone! #excited #happy',
  'Warning: this contains harassment language',
  '🎉 Celebrating 1000 followers! Thank you all! @everyone',
];

testPosts.forEach((post, index) => {
  console.log(`\nPost ${index + 1}: "${post.substring(0, 40)}${post.length > 40 ? '...' : ''}"`);
  
  const result = validateTwitterPost(post);
  
  if (result.success) {
    console.log('  ✅ SAFE');
    if (result.warnings.length > 0) {
      result.warnings.forEach(w => console.log(`  ⚠️  Warning: ${w}`));
    }
  } else {
    console.log('  ❌ VIOLATIONS:');
    result.errors.forEach(err => {
      console.log(`     • ${err.code}: ${err.message}`);
      if (err.suggestion) {
        console.log(`       💡 ${err.suggestion}`);
      }
    });
  }
});

// Example 4: Cross-platform validation
console.log('\n\n🌐 CROSS-PLATFORM VALIDATION\n');
console.log('-'.repeat(60));

const crossPlatformPost = 'Building something amazing with TypeScript! 🚀 #coding';
console.log(`\nTesting: "${crossPlatformPost}"`);

const crossResult = validateAllPlatforms(crossPlatformPost);
console.log(`\nSafe for all platforms: ${crossResult.safeForAll ? '✅ Yes' : '❌ No'}`);
console.log(`Safe platforms: ${crossResult.safePlatforms.join(', ') || 'None'}`);
console.log(`Unsafe platforms: ${crossResult.unsafePlatforms.join(', ') || 'None'}`);

// Example 5: Assertion function (throws on violation)
console.log('\n\n⚡ ASSERTION DEMO\n');
console.log('-'.repeat(60));

try {
  const assertionTest = 'This is a clean message';
  assertTwitterSafe(assertionTest);
  // If we get here, TypeScript knows assertionTest is TwitterSafe
  console.log('✅ Assertion passed: Content is safe');
} catch (error) {
  if (error instanceof PolicyViolationError) {
    console.log('❌ Assertion failed:', error.message);
  }
}

try {
  const assertionTest = 'This contains scam content';
  assertTwitterSafe(assertionTest);
  console.log('✅ Assertion passed');
} catch (error) {
  if (error instanceof PolicyViolationError) {
    console.log('❌ Assertion failed:', error.message);
  }
}

// ============================================================================
// PART 4: TYPE-SAFE POST HANDLING PATTERN
// ============================================================================

console.log('\n\n📚 TYPE-SAFE PATTERN EXAMPLE\n');
console.log('-'.repeat(60));

// This function ONLY accepts verified safe posts
function publishToTwitter(post: TwitterSafe): void {
  console.log(`📤 Publishing to Twitter: "${post}"`);
  // In real code, this would call Twitter API
}

// This function ONLY accepts verified safe posts
function publishToInstagram(post: InstagramSafe): void {
  console.log(`📤 Publishing to Instagram: "${post}"`);
}

// Usage pattern: validate then publish
function safePublish(content: string): void {
  const result = validateTwitterPost(content);
  
  if (result.success) {
    // TypeScript knows result.safePost is TwitterSafe
    publishToTwitter(result.safePost);
  } else {
    console.log('❌ Cannot publish - content violates policy');
    result.errors.forEach(e => console.log(`   • ${e.message}`));
  }
}

console.log('\nAttempting to publish safe content:');
safePublish('Hello Twitter! Great day for coding! ☀️');

console.log('\nAttempting to publish unsafe content:');
safePublish('Click here for a scam offer!!!');

// ============================================================================
// SUMMARY
// ============================================================================

console.log('\n\n' + '='.repeat(60));
console.log('📋 SUMMARY');
console.log('='.repeat(60));
console.log(`
This demo showcases:

1. COMPILE-TIME VERIFICATION
   - TypeScript types that verify strings at compile time
   - Template literal types for pattern matching
   - Conditional types for validation logic

2. BRANDED TYPES
   - SafePost<Platform> branded types
   - Distinct types for each platform (TwitterSafe, InstagramSafe, etc.)

3. TYPE GUARDS
   - Runtime validation with type narrowing
   - isTwitterSafe(), isInstagramSafe(), etc.

4. ASSERTION FUNCTIONS
   - assertTwitterSafe() throws on violation
   - Narrows type after successful assertion

5. TYPE-SAFE PATTERNS
   - Functions that only accept verified content
   - Compile-time guarantee of safe publishing

Run the server (npm run dev) to see the full web interface!
`);
