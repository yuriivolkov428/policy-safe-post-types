/**
 * ============================================================================
 * PLATFORM-SPECIFIC POLICY TYPE DEFINITIONS
 * ============================================================================
 * 
 * Each social media platform has unique community guidelines. This module
 * defines type-safe policies that can be verified at compile-time.
 */

import type { 
  PolicyDefinition, 
  SafePost, 
  VerifyAgainstList,
  Contains,
  StringLength,
  Violation
} from './core.js';

// ============================================================================
// TWITTER/X POLICY
// ============================================================================

export const TwitterPolicy = {
  maxLength: 280,
  maxHashtags: 30,
  maxMentions: 50,
  maxUrls: 4,
  forbiddenPatterns: [
    'hate',
    'violence',
    'harassment',
    'spam',
    'scam',
    'malware',
    'phishing',
    'doxxing',
    'threat',
    'abuse'
  ] as const,
  sensitiveCategories: [
    'adult_content',
    'graphic_violence',
    'hateful_imagery'
  ] as const
} as const satisfies PolicyDefinition;

export type TwitterPolicyType = typeof TwitterPolicy;
export type TwitterForbiddenWords = TwitterPolicyType['forbiddenPatterns'][number];

/** Compile-time Twitter post verification */
export type VerifyTwitterPost<Content extends string> = 
  VerifyAgainstList<Content, 'Twitter', TwitterPolicyType['forbiddenPatterns']>;


// ============================================================================
// INSTAGRAM POLICY
// ============================================================================

export const InstagramPolicy = {
  maxLength: 2200,
  maxHashtags: 30,
  maxMentions: 20,
  forbiddenPatterns: [
    'hate',
    'bullying',
    'harassment',
    'nudity',
    'violence',
    'spam',
    'scam',
    'self-harm',
    'eating_disorder',
    'suicide'
  ] as const,
  contentWarnings: [
    'sensitive_content',
    'graphic_content',
    'disturbing_content'
  ] as const
} as const satisfies PolicyDefinition;

export type InstagramPolicyType = typeof InstagramPolicy;
export type InstagramForbiddenWords = InstagramPolicyType['forbiddenPatterns'][number];

/** Compile-time Instagram post verification */
export type VerifyInstagramPost<Content extends string> = 
  VerifyAgainstList<Content, 'Instagram', InstagramPolicyType['forbiddenPatterns']>;


// ============================================================================
// LINKEDIN POLICY
// ============================================================================

export const LinkedInPolicy = {
  maxLength: 3000,
  maxHashtags: 30,
  forbiddenPatterns: [
    'hate',
    'harassment',
    'spam',
    'scam',
    'fraud',
    'impersonation',
    'misinformation',
    'conspiracy',
    'recruitment_scam'
  ] as const,
  professionalViolations: [
    'fake_credentials',
    'misleading_job_posts',
    'pyramid_scheme'
  ] as const
} as const satisfies PolicyDefinition;

export type LinkedInPolicyType = typeof LinkedInPolicy;
export type LinkedInForbiddenWords = LinkedInPolicyType['forbiddenPatterns'][number];

/** Compile-time LinkedIn post verification */
export type VerifyLinkedInPost<Content extends string> = 
  VerifyAgainstList<Content, 'LinkedIn', LinkedInPolicyType['forbiddenPatterns']>;


// ============================================================================
// TIKTOK POLICY
// ============================================================================

export const TikTokPolicy = {
  maxLength: 2200,
  maxHashtags: 100,
  forbiddenPatterns: [
    'hate',
    'harassment',
    'violence',
    'dangerous_acts',
    'self-harm',
    'eating_disorder',
    'suicide',
    'nudity',
    'minor_safety',
    'illegal_activities',
    'spam',
    'scam'
  ] as const,
  ageRestrictedContent: [
    'alcohol',
    'tobacco',
    'gambling',
    'adult_themes'
  ] as const
} as const satisfies PolicyDefinition;

export type TikTokPolicyType = typeof TikTokPolicy;
export type TikTokForbiddenWords = TikTokPolicyType['forbiddenPatterns'][number];

/** Compile-time TikTok post verification */
export type VerifyTikTokPost<Content extends string> = 
  VerifyAgainstList<Content, 'TikTok', TikTokPolicyType['forbiddenPatterns']>;


// ============================================================================
// UNIFIED POLICY MAP
// ============================================================================

export const PlatformPolicies = {
  twitter: TwitterPolicy,
  instagram: InstagramPolicy,
  linkedin: LinkedInPolicy,
  tiktok: TikTokPolicy
} as const;

export type PlatformName = keyof typeof PlatformPolicies;

export type PlatformPolicy<P extends PlatformName> = typeof PlatformPolicies[P];

/** Get the appropriate SafePost type for a platform */
export type SafePostFor<P extends PlatformName> = 
  P extends 'twitter' ? SafePost<'Twitter'> :
  P extends 'instagram' ? SafePost<'Instagram'> :
  P extends 'linkedin' ? SafePost<'LinkedIn'> :
  P extends 'tiktok' ? SafePost<'TikTok'> :
  never;


// ============================================================================
// CROSS-PLATFORM VERIFICATION
// ============================================================================

/** Verify post against all platforms simultaneously */
export type VerifyAllPlatforms<Content extends string> = {
  twitter: VerifyTwitterPost<Content>;
  instagram: VerifyInstagramPost<Content>;
  linkedin: VerifyLinkedInPost<Content>;
  tiktok: VerifyTikTokPost<Content>;
};

/** Check if post is safe for all platforms */
export type IsSafeForAllPlatforms<Content extends string> = 
  VerifyTwitterPost<Content> extends SafePost<any>
    ? VerifyInstagramPost<Content> extends SafePost<any>
      ? VerifyLinkedInPost<Content> extends SafePost<any>
        ? VerifyTikTokPost<Content> extends SafePost<any>
          ? true
          : false
        : false
      : false
    : false;


// ============================================================================
// COMPILE-TIME USAGE EXAMPLES
// ============================================================================

// These are type-level tests that verify at compile-time:

// ✅ Safe post - should compile
type SafeExample = VerifyTwitterPost<'Hello world! Check out my new project.'>;
//   ^? SafePost<'Twitter'>

// ❌ Unsafe post - should produce Violation type
type UnsafeExample = VerifyTwitterPost<'This contains hate speech'>;
//   ^? Violation<'Post contains forbidden word: "hate"'>

// Cross-platform check
type CrossPlatformCheck = VerifyAllPlatforms<'Building something amazing today!'>;
//   ^? { twitter: SafePost<'Twitter'>; instagram: SafePost<'Instagram'>; ... }
