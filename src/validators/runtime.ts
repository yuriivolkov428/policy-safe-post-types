/**
 * ============================================================================
 * RUNTIME VALIDATORS WITH TYPE GUARDS
 * ============================================================================
 * 
 * Since user-submitted content is only known at runtime, we need type guards
 * that validate content and return properly branded types.
 * 
 * This bridges compile-time type safety with runtime validation.
 */

import type { 
  SafePost, 
  PolicyDefinition,
  TwitterSafe,
  InstagramSafe,
  LinkedInSafe,
  TikTokSafe
} from '../types/core.js';

import {
  TwitterPolicy,
  InstagramPolicy,
  LinkedInPolicy,
  TikTokPolicy,
  PlatformPolicies,
  type PlatformName
} from '../types/policies.js';

// ============================================================================
// VALIDATION RESULT TYPES
// ============================================================================

export interface ValidationSuccess<T extends SafePost> {
  success: true;
  safePost: T;
  platform: string;
  warnings: string[];
}

export interface ValidationFailure {
  success: false;
  errors: ValidationError[];
  platform: string;
}

export interface ValidationError {
  code: string;
  message: string;
  severity: 'error' | 'warning';
  position?: { start: number; end: number };
  suggestion?: string;
}

export type ValidationResult<T extends SafePost> = ValidationSuccess<T> | ValidationFailure;

// ============================================================================
// CORE VALIDATION ENGINE
// ============================================================================

export class PolicyValidator {
  /**
   * Validate content against a policy definition
   */
  static validate(
    content: string,
    policy: PolicyDefinition,
    platformName: string
  ): { valid: boolean; errors: ValidationError[]; warnings: string[] } {
    const errors: ValidationError[] = [];
    const warnings: string[] = [];

    // Check max length
    if (content.length > policy.maxLength) {
      errors.push({
        code: 'LENGTH_EXCEEDED',
        message: `Content length (${content.length}) exceeds maximum (${policy.maxLength})`,
        severity: 'error',
        suggestion: `Shorten your post to ${policy.maxLength} characters or less`
      });
    }

    // Check forbidden patterns
    const contentLower = content.toLowerCase();
    for (const forbidden of policy.forbiddenPatterns) {
      if (contentLower.includes(forbidden.toLowerCase())) {
        // Find position for highlighting
        const position = contentLower.indexOf(forbidden.toLowerCase());
        errors.push({
          code: 'FORBIDDEN_CONTENT',
          message: `Content contains forbidden pattern: "${forbidden}"`,
          severity: 'error',
          position: { start: position, end: position + forbidden.length },
          suggestion: `Remove or rephrase the content containing "${forbidden}"`
        });
      }
    }

    // Check hashtag count
    const hashtagCount = (content.match(/#\w+/g) || []).length;
    if (policy.maxHashtags && hashtagCount > policy.maxHashtags) {
      errors.push({
        code: 'TOO_MANY_HASHTAGS',
        message: `Too many hashtags (${hashtagCount}), maximum is ${policy.maxHashtags}`,
        severity: 'error',
        suggestion: `Reduce hashtags to ${policy.maxHashtags} or fewer`
      });
    }

    // Check mention count
    const mentionCount = (content.match(/@\w+/g) || []).length;
    if (policy.maxMentions && mentionCount > policy.maxMentions) {
      errors.push({
        code: 'TOO_MANY_MENTIONS',
        message: `Too many mentions (${mentionCount}), maximum is ${policy.maxMentions}`,
        severity: 'error',
        suggestion: `Reduce mentions to ${policy.maxMentions} or fewer`
      });
    }

    // Check URL count
    const urlCount = (content.match(/https?:\/\/\S+/g) || []).length;
    if (policy.maxUrls && urlCount > policy.maxUrls) {
      errors.push({
        code: 'TOO_MANY_URLS',
        message: `Too many URLs (${urlCount}), maximum is ${policy.maxUrls}`,
        severity: 'error',
        suggestion: `Reduce URLs to ${policy.maxUrls} or fewer`
      });
    }

    // Add warnings for near-limit content
    if (content.length > policy.maxLength * 0.9 && content.length <= policy.maxLength) {
      warnings.push(`Content is ${Math.round((content.length / policy.maxLength) * 100)}% of maximum length`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }
}

// ============================================================================
// TYPE GUARDS - Bridge Runtime to Compile-Time Types
// ============================================================================

/**
 * Type guard for Twitter-safe posts.
 * Validates content and narrows the type to TwitterSafe.
 */
export function isTwitterSafe(content: string): content is TwitterSafe {
  const result = PolicyValidator.validate(content, TwitterPolicy, 'Twitter');
  return result.valid;
}

/**
 * Type guard for Instagram-safe posts.
 */
export function isInstagramSafe(content: string): content is InstagramSafe {
  const result = PolicyValidator.validate(content, InstagramPolicy, 'Instagram');
  return result.valid;
}

/**
 * Type guard for LinkedIn-safe posts.
 */
export function isLinkedInSafe(content: string): content is LinkedInSafe {
  const result = PolicyValidator.validate(content, LinkedInPolicy, 'LinkedIn');
  return result.valid;
}

/**
 * Type guard for TikTok-safe posts.
 */
export function isTikTokSafe(content: string): content is TikTokSafe {
  const result = PolicyValidator.validate(content, TikTokPolicy, 'TikTok');
  return result.valid;
}

// ============================================================================
// VALIDATION FUNCTIONS WITH FULL RESULTS
// ============================================================================

/**
 * Validate content for Twitter with detailed results
 */
export function validateTwitterPost(content: string): ValidationResult<TwitterSafe> {
  const result = PolicyValidator.validate(content, TwitterPolicy, 'Twitter');
  
  if (result.valid) {
    return {
      success: true,
      safePost: content as TwitterSafe,
      platform: 'Twitter',
      warnings: result.warnings
    };
  }
  
  return {
    success: false,
    errors: result.errors,
    platform: 'Twitter'
  };
}

/**
 * Validate content for Instagram with detailed results
 */
export function validateInstagramPost(content: string): ValidationResult<InstagramSafe> {
  const result = PolicyValidator.validate(content, InstagramPolicy, 'Instagram');
  
  if (result.valid) {
    return {
      success: true,
      safePost: content as InstagramSafe,
      platform: 'Instagram',
      warnings: result.warnings
    };
  }
  
  return {
    success: false,
    errors: result.errors,
    platform: 'Instagram'
  };
}

/**
 * Validate content for LinkedIn with detailed results
 */
export function validateLinkedInPost(content: string): ValidationResult<LinkedInSafe> {
  const result = PolicyValidator.validate(content, LinkedInPolicy, 'LinkedIn');
  
  if (result.valid) {
    return {
      success: true,
      safePost: content as LinkedInSafe,
      platform: 'LinkedIn',
      warnings: result.warnings
    };
  }
  
  return {
    success: false,
    errors: result.errors,
    platform: 'LinkedIn'
  };
}

/**
 * Validate content for TikTok with detailed results
 */
export function validateTikTokPost(content: string): ValidationResult<TikTokSafe> {
  const result = PolicyValidator.validate(content, TikTokPolicy, 'TikTok');
  
  if (result.valid) {
    return {
      success: true,
      safePost: content as TikTokSafe,
      platform: 'TikTok',
      warnings: result.warnings
    };
  }
  
  return {
    success: false,
    errors: result.errors,
    platform: 'TikTok'
  };
}

// ============================================================================
// GENERIC PLATFORM VALIDATOR
// ============================================================================

type PlatformSafeMap = {
  twitter: TwitterSafe;
  instagram: InstagramSafe;
  linkedin: LinkedInSafe;
  tiktok: TikTokSafe;
};

/**
 * Generic validator for any supported platform
 */
export function validateForPlatform<P extends PlatformName>(
  content: string,
  platform: P
): ValidationResult<PlatformSafeMap[P]> {
  const policy = PlatformPolicies[platform];
  const result = PolicyValidator.validate(content, policy, platform);
  
  if (result.valid) {
    return {
      success: true,
      safePost: content as PlatformSafeMap[P],
      platform,
      warnings: result.warnings
    };
  }
  
  return {
    success: false,
    errors: result.errors,
    platform
  };
}

// ============================================================================
// CROSS-PLATFORM VALIDATION
// ============================================================================

export interface CrossPlatformResult {
  content: string;
  results: {
    [K in PlatformName]: ValidationResult<PlatformSafeMap[K]>;
  };
  safeForAll: boolean;
  safePlatforms: PlatformName[];
  unsafePlatforms: PlatformName[];
}

/**
 * Validate content against all platforms simultaneously
 */
export function validateAllPlatforms(content: string): CrossPlatformResult {
  const results = {
    twitter: validateTwitterPost(content),
    instagram: validateInstagramPost(content),
    linkedin: validateLinkedInPost(content),
    tiktok: validateTikTokPost(content)
  };

  const platforms = Object.keys(results) as PlatformName[];
  const safePlatforms = platforms.filter(p => results[p].success);
  const unsafePlatforms = platforms.filter(p => !results[p].success);

  return {
    content,
    results,
    safeForAll: unsafePlatforms.length === 0,
    safePlatforms,
    unsafePlatforms
  };
}

// ============================================================================
// ASSERTION FUNCTIONS - For type-safe post handling
// ============================================================================

/**
 * Assert that content is safe, throw if not
 */
export function assertTwitterSafe(content: string): asserts content is TwitterSafe {
  const result = validateTwitterPost(content);
  if (!result.success) {
    throw new PolicyViolationError('Twitter', result.errors);
  }
}

export function assertInstagramSafe(content: string): asserts content is InstagramSafe {
  const result = validateInstagramPost(content);
  if (!result.success) {
    throw new PolicyViolationError('Instagram', result.errors);
  }
}

export function assertLinkedInSafe(content: string): asserts content is LinkedInSafe {
  const result = validateLinkedInPost(content);
  if (!result.success) {
    throw new PolicyViolationError('LinkedIn', result.errors);
  }
}

export function assertTikTokSafe(content: string): asserts content is TikTokSafe {
  const result = validateTikTokPost(content);
  if (!result.success) {
    throw new PolicyViolationError('TikTok', result.errors);
  }
}

// ============================================================================
// CUSTOM ERROR CLASS
// ============================================================================

export class PolicyViolationError extends Error {
  constructor(
    public readonly platform: string,
    public readonly violations: ValidationError[]
  ) {
    const messages = violations.map(v => v.message).join('; ');
    super(`${platform} policy violation: ${messages}`);
    this.name = 'PolicyViolationError';
  }
}
