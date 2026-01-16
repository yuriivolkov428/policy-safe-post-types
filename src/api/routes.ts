/**
 * ============================================================================
 * API ROUTES FOR POLICY MANAGEMENT AND POST VERIFICATION
 * ============================================================================
 */

import { Router, Request, Response } from 'express';
import { PolicyStore, CreatePolicyInput } from './policyStore.js';
import { 
  validateAllPlatforms, 
  PolicyValidator,
  ValidationError
} from '../validators/runtime.js';
import { 
  PlatformPolicies, 
  type PlatformName 
} from '../types/policies.js';

const router = Router();

// ============================================================================
// POLICY ENDPOINTS
// ============================================================================

/**
 * GET /api/policies
 * Get all policies
 */
router.get('/policies', (_req: Request, res: Response) => {
  const policies = PolicyStore.getAll();
  res.json({ success: true, data: policies });
});

/**
 * GET /api/policies/:id
 * Get policy by ID
 */
router.get('/policies/:id', (req: Request, res: Response) => {
  const policy = PolicyStore.getById(req.params.id!);
  if (!policy) {
    res.status(404).json({ success: false, error: 'Policy not found' });
    return;
  }
  res.json({ success: true, data: policy });
});

/**
 * GET /api/policies/platform/:platform
 * Get policies by platform
 */
router.get('/policies/platform/:platform', (req: Request, res: Response) => {
  const policies = PolicyStore.getByPlatform(req.params.platform!);
  res.json({ success: true, data: policies });
});

/**
 * POST /api/policies
 * Create a new policy
 */
router.post('/policies', (req: Request, res: Response) => {
  try {
    const input = req.body as CreatePolicyInput;
    
    // Validate input
    if (!input.name || !input.platform || !input.maxLength || !input.forbiddenPatterns) {
      res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: name, platform, maxLength, forbiddenPatterns' 
      });
      return;
    }

    const policy = PolicyStore.create(input);
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

/**
 * PUT /api/policies/:id
 * Update a policy
 */
router.put('/policies/:id', (req: Request, res: Response) => {
  const updated = PolicyStore.update(req.params.id!, req.body);
  if (!updated) {
    res.status(404).json({ success: false, error: 'Policy not found' });
    return;
  }
  res.json({ success: true, data: updated });
});

/**
 * DELETE /api/policies/:id
 * Delete a policy
 */
router.delete('/policies/:id', (req: Request, res: Response) => {
  const deleted = PolicyStore.delete(req.params.id!);
  if (!deleted) {
    res.status(404).json({ success: false, error: 'Policy not found' });
    return;
  }
  res.json({ success: true, message: 'Policy deleted' });
});

/**
 * POST /api/policies/:id/toggle
 * Toggle policy active status
 */
router.post('/policies/:id/toggle', (req: Request, res: Response) => {
  const policy = PolicyStore.toggleActive(req.params.id!);
  if (!policy) {
    res.status(404).json({ success: false, error: 'Policy not found' });
    return;
  }
  res.json({ success: true, data: policy });
});

// ============================================================================
// VERIFICATION ENDPOINTS
// ============================================================================

interface VerifyRequest {
  content: string;
  platform?: PlatformName | 'all';
  policyId?: string;
}

/**
 * POST /api/verify
 * Verify a post against platform guidelines
 */
router.post('/verify', (req: Request, res: Response) => {
  try {
    const { content, platform = 'all', policyId } = req.body as VerifyRequest;

    if (!content) {
      res.status(400).json({ success: false, error: 'Content is required' });
      return;
    }

    // If custom policy ID provided, use that
    if (policyId) {
      const customPolicy = PolicyStore.getById(policyId);
      if (!customPolicy) {
        res.status(404).json({ success: false, error: 'Policy not found' });
        return;
      }

      const result = PolicyValidator.validate(content, customPolicy, customPolicy.platform);
      res.json({
        success: true,
        data: {
          content,
          platform: customPolicy.platform,
          policyName: customPolicy.name,
          valid: result.valid,
          errors: result.errors,
          warnings: result.warnings,
          stats: getContentStats(content)
        }
      });
      return;
    }

    // Verify against all platforms or specific platform
    if (platform === 'all') {
      const result = validateAllPlatforms(content);
      res.json({
        success: true,
        data: {
          ...result,
          stats: getContentStats(content)
        }
      });
    } else if (platform in PlatformPolicies) {
      const policy = PlatformPolicies[platform];
      const result = PolicyValidator.validate(content, policy, platform);
      res.json({
        success: true,
        data: {
          content,
          platform,
          valid: result.valid,
          errors: result.errors,
          warnings: result.warnings,
          stats: getContentStats(content)
        }
      });
    } else {
      res.status(400).json({ 
        success: false, 
        error: `Invalid platform: ${platform}. Valid options: twitter, instagram, linkedin, tiktok, all` 
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

/**
 * POST /api/verify/batch
 * Verify multiple posts at once
 */
router.post('/verify/batch', (req: Request, res: Response) => {
  try {
    const { posts, platform = 'all' } = req.body as { 
      posts: string[]; 
      platform?: PlatformName | 'all'; 
    };

    if (!posts || !Array.isArray(posts)) {
      res.status(400).json({ success: false, error: 'Posts array is required' });
      return;
    }

    const results = posts.map((content, index) => {
      if (platform === 'all') {
        return {
          index,
          content: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
          ...validateAllPlatforms(content)
        };
      } else {
        const policy = PlatformPolicies[platform];
        const result = PolicyValidator.validate(content, policy, platform);
        return {
          index,
          content: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
          platform,
          valid: result.valid,
          errors: result.errors
        };
      }
    });

    const summary = {
      total: posts.length,
      valid: results.filter(r => 'safeForAll' in r ? r.safeForAll : r.valid).length,
      invalid: results.filter(r => 'safeForAll' in r ? !r.safeForAll : !r.valid).length
    };

    res.json({ success: true, data: { results, summary } });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// ============================================================================
// PLATFORM INFO ENDPOINTS
// ============================================================================

/**
 * GET /api/platforms
 * Get available platforms and their constraints
 */
router.get('/platforms', (_req: Request, res: Response) => {
  const platforms = Object.entries(PlatformPolicies).map(([name, policy]) => ({
    name,
    maxLength: policy.maxLength,
    maxHashtags: policy.maxHashtags,
    maxMentions: policy.maxMentions,
    maxUrls: policy.maxUrls,
    forbiddenPatternsCount: policy.forbiddenPatterns.length
  }));

  res.json({ success: true, data: platforms });
});

/**
 * GET /api/platforms/:platform
 * Get detailed platform policy
 */
router.get('/platforms/:platform', (req: Request, res: Response) => {
  const platform = req.params.platform as PlatformName;
  
  if (!(platform in PlatformPolicies)) {
    res.status(404).json({ success: false, error: 'Platform not found' });
    return;
  }

  res.json({ success: true, data: PlatformPolicies[platform] });
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function getContentStats(content: string) {
  return {
    length: content.length,
    wordCount: content.split(/\s+/).filter(w => w.length > 0).length,
    hashtagCount: (content.match(/#\w+/g) || []).length,
    mentionCount: (content.match(/@\w+/g) || []).length,
    urlCount: (content.match(/https?:\/\/\S+/g) || []).length,
    emojiCount: (content.match(/[\u{1F300}-\u{1F9FF}]/gu) || []).length
  };
}

export default router;
