/**
 * ============================================================================
 * COMPILE-TIME VERIFICATION SYSTEM FOR SOCIAL MEDIA POSTS
 * ============================================================================
 * 
 * This module demonstrates multiple ways to extend TypeScript's type system
 * to verify text posts against community guidelines at compile-time.
 * 
 * METHODS TO EXTEND TYPESCRIPT'S TYPE SYSTEM:
 * 
 * 1. Template Literal Types - Parse and validate string patterns
 * 2. Conditional Types - Branching logic for type-level computations
 * 3. Recursive Types - Deep pattern matching and string manipulation
 * 4. Mapped Types - Transform types programmatically
 * 5. Branded/Nominal Types - Create distinct types for validated data
 * 6. Type Guards - Narrow types at runtime with type safety
 * 7. Const Assertions - Preserve literal types from expressions
 * 8. Intersection & Union Types - Combine type constraints
 * 9. Infer Keyword - Extract types from complex structures
 * 10. Never Type - Represent impossible states (violations)
 */

// ============================================================================
// 1. BRANDED TYPES (Nominal Typing Pattern)
// ============================================================================
// TypeScript uses structural typing by default. Branded types add a phantom
// property to create distinct types for validated vs unvalidated content.

declare const __brand: unique symbol;
type Brand<T, B> = T & { [__brand]: B };

/** A post that has been verified as safe */
export type SafePost<Platform extends string = string> = Brand<string, `SafePost_${Platform}`>;

/** A post that has NOT been verified */
export type UnsafePost = string;

/** Platform identifier brands */
export type TwitterSafe = SafePost<'Twitter'>;
export type InstagramSafe = SafePost<'Instagram'>;
export type LinkedInSafe = SafePost<'LinkedIn'>;
export type TikTokSafe = SafePost<'TikTok'>;


// ============================================================================
// 2. TEMPLATE LITERAL TYPES - String Pattern Matching
// ============================================================================
// These types operate on string literals at the type level, allowing us to
// detect patterns within strings at compile-time.

/** Convert string to lowercase at type level */
export type Lowercase<S extends string> = S extends `${infer F}${infer R}`
  ? `${F extends Uppercase<F> ? Lowercase<F> : F}${Lowercase<R>}`
  : S;

/** Check if string S contains substring Sub */
export type Contains<S extends string, Sub extends string> = 
  S extends `${string}${Sub}${string}` ? true : false;

/** Check if string starts with prefix */
export type StartsWith<S extends string, Prefix extends string> = 
  S extends `${Prefix}${string}` ? true : false;

/** Check if string ends with suffix */
export type EndsWith<S extends string, Suffix extends string> = 
  S extends `${string}${Suffix}` ? true : false;

/** Extract words from a string (split by spaces) */
export type Words<S extends string> = 
  S extends `${infer Word} ${infer Rest}` 
    ? Word | Words<Rest> 
    : S;


// ============================================================================
// 3. CONDITIONAL TYPES - Branching Logic for Violations
// ============================================================================
// Use conditional types to check if content violates rules and return
// descriptive error types.

/** Base violation result types */
export type ViolationResult<Violated extends boolean, Reason extends string = ''> = {
  violated: Violated;
  reason: Reason;
};

export type NoViolation = ViolationResult<false, ''>;
export type Violation<Reason extends string> = ViolationResult<true, Reason>;

/** Check if a word is in a forbidden list */
export type IsForbiddenWord<
  Word extends string, 
  ForbiddenList extends string
> = Lowercase<Word> extends Lowercase<ForbiddenList> ? true : false;


// ============================================================================
// 4. RECURSIVE TYPES - Deep String Analysis
// ============================================================================
// Recursive types allow us to iterate through string content character by
// character or word by word to detect violations.

/** Count occurrences of a substring */
export type CountOccurrences<
  S extends string, 
  Sub extends string,
  Count extends any[] = []
> = S extends `${string}${Sub}${infer Rest}`
  ? CountOccurrences<Rest, Sub, [...Count, any]>
  : Count['length'];

/** Check if string exceeds max length */
export type ExceedsLength<
  S extends string, 
  MaxLen extends number,
  Counter extends any[] = []
> = Counter['length'] extends MaxLen
  ? true
  : S extends `${string}${infer Rest}`
    ? ExceedsLength<Rest, MaxLen, [...Counter, any]>
    : false;

/** String length at type level */
export type StringLength<
  S extends string,
  Counter extends any[] = []
> = S extends `${string}${infer Rest}`
  ? StringLength<Rest, [...Counter, any]>
  : Counter['length'];


// ============================================================================
// 5. MAPPED TYPES - Transform Policy Definitions
// ============================================================================
// Mapped types allow us to generate new types by transforming existing ones,
// useful for creating platform-specific rule sets.

/** Policy definition structure */
export interface PolicyDefinition {
  maxLength: number;
  forbiddenPatterns: readonly string[];
  requiredPatterns?: readonly string[];
  allowedDomains?: readonly string[];
  maxHashtags?: number;
  maxMentions?: number;
  maxUrls?: number;
  maxEmojis?: number;
}

/** Map policy to validation function types */
export type PolicyValidator<P extends PolicyDefinition> = {
  [K in keyof P]: P[K] extends number 
    ? (value: number) => boolean 
    : P[K] extends readonly string[] 
      ? (content: string) => boolean 
      : never;
};

/** Extract forbidden words as union type from policy */
export type ForbiddenWordsUnion<P extends PolicyDefinition> = 
  P['forbiddenPatterns'][number];


// ============================================================================
// 6. INTERSECTION & UNION TYPES - Combine Constraints
// ============================================================================
// Combine multiple constraints to create comprehensive validation.

/** All platform types combined */
export type AnyPlatformSafe = TwitterSafe | InstagramSafe | LinkedInSafe | TikTokSafe;

/** Post that satisfies multiple platform requirements */
export type CrossPlatformSafe = TwitterSafe & InstagramSafe & LinkedInSafe;


// ============================================================================
// 7. INFER KEYWORD - Extract Violation Details
// ============================================================================
// The infer keyword allows us to extract types from complex structures,
// useful for providing detailed error messages.

/** Extract platform name from SafePost brand */
export type ExtractPlatform<T> = T extends SafePost<infer P> ? P : never;

/** Extract violation reason from result */
export type ExtractReason<T> = T extends Violation<infer R> ? R : never;


// ============================================================================
// 8. NEVER TYPE - Impossible States
// ============================================================================
// The never type represents values that should never occur, perfect for
// marking content that definitely violates guidelines.

/** Type that is never valid - used for definite violations */
export type DefinitelyViolates = never;

/** Assert that a condition holds, or return never */
export type Assert<Condition extends boolean, ErrorMsg extends string> = 
  Condition extends true ? true : never;


// ============================================================================
// 9. COMPILE-TIME VIOLATION CHECKER
// ============================================================================
// Combine all techniques to create a comprehensive compile-time checker.

/** 
 * Main compile-time verification type.
 * Returns either the safe branded type or a descriptive error type.
 */
export type VerifyPost<
  Content extends string,
  Platform extends string,
  ForbiddenWords extends string
> = Contains<Lowercase<Content>, Lowercase<ForbiddenWords>> extends true
  ? Violation<`Post contains forbidden content for ${Platform}`>
  : SafePost<Platform>;

/**
 * Check multiple forbidden words
 */
export type VerifyAgainstList<
  Content extends string,
  Platform extends string,
  ForbiddenList extends readonly string[]
> = ForbiddenList extends readonly [infer First extends string, ...infer Rest extends readonly string[]]
  ? Contains<Lowercase<Content>, Lowercase<First>> extends true
    ? Violation<`Post contains forbidden word: "${First}"`>
    : VerifyAgainstList<Content, Platform, Rest>
  : SafePost<Platform>;


// ============================================================================
// 10. TYPE-LEVEL ERROR MESSAGES
// ============================================================================
// Create informative compile-time errors using template literal types.

export type PolicyError<
  Platform extends string,
  Rule extends string,
  Details extends string = ''
> = `[${Platform} Policy Violation] ${Rule}${Details extends '' ? '' : `: ${Details}`}`;

export type LengthViolation<
  Platform extends string,
  Actual extends number,
  Max extends number
> = PolicyError<Platform, 'Content exceeds maximum length', `${Actual} > ${Max}`>;

export type ContentViolation<
  Platform extends string,
  ForbiddenContent extends string
> = PolicyError<Platform, 'Forbidden content detected', ForbiddenContent>;
