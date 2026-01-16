/**
 * ============================================================================
 * CUSTOM POLICY STORE
 * ============================================================================
 * 
 * In-memory store for custom user-defined policies.
 * In production, this would be backed by a database.
 */

import { v4 as uuidv4 } from 'uuid';
import type { PolicyDefinition } from '../types/core.js';

export interface CustomPolicy extends PolicyDefinition {
  id: string;
  name: string;
  platform: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface CreatePolicyInput {
  name: string;
  platform: string;
  description: string;
  maxLength: number;
  forbiddenPatterns: string[];
  requiredPatterns?: string[];
  maxHashtags?: number;
  maxMentions?: number;
  maxUrls?: number;
}

// In-memory policy store
const policies = new Map<string, CustomPolicy>();

// Initialize with default policies
const defaultPolicies: CreatePolicyInput[] = [
  {
    name: 'Default Twitter Policy',
    platform: 'twitter',
    description: 'Standard Twitter community guidelines',
    maxLength: 280,
    forbiddenPatterns: ['hate', 'violence', 'harassment', 'spam', 'scam', 'malware', 'phishing'],
    maxHashtags: 30,
    maxMentions: 50,
    maxUrls: 4
  },
  {
    name: 'Default Instagram Policy',
    platform: 'instagram',
    description: 'Standard Instagram community guidelines',
    maxLength: 2200,
    forbiddenPatterns: ['hate', 'bullying', 'harassment', 'nudity', 'violence', 'spam', 'scam'],
    maxHashtags: 30,
    maxMentions: 20
  },
  {
    name: 'Default LinkedIn Policy',
    platform: 'linkedin',
    description: 'Standard LinkedIn professional guidelines',
    maxLength: 3000,
    forbiddenPatterns: ['hate', 'harassment', 'spam', 'scam', 'fraud', 'misinformation'],
    maxHashtags: 30
  },
  {
    name: 'Strict Content Policy',
    platform: 'custom',
    description: 'Extra strict policy for sensitive brands',
    maxLength: 500,
    forbiddenPatterns: [
      'hate', 'violence', 'harassment', 'spam', 'scam',
      'controversial', 'political', 'offensive', 'explicit',
      'drugs', 'alcohol', 'gambling', 'adult'
    ],
    maxHashtags: 5,
    maxMentions: 3,
    maxUrls: 1
  }
];

// Initialize default policies
function initializeDefaults() {
  if (policies.size === 0) {
    for (const input of defaultPolicies) {
      const id = uuidv4();
      const now = new Date();
      policies.set(id, {
        ...input,
        id,
        forbiddenPatterns: input.forbiddenPatterns as readonly string[],
        requiredPatterns: input.requiredPatterns as readonly string[] | undefined,
        createdAt: now,
        updatedAt: now,
        isActive: true
      });
    }
  }
}

initializeDefaults();

export const PolicyStore = {
  /**
   * Get all policies
   */
  getAll(): CustomPolicy[] {
    return Array.from(policies.values());
  },

  /**
   * Get policy by ID
   */
  getById(id: string): CustomPolicy | undefined {
    return policies.get(id);
  },

  /**
   * Get policies by platform
   */
  getByPlatform(platform: string): CustomPolicy[] {
    return Array.from(policies.values()).filter(p => p.platform === platform);
  },

  /**
   * Create a new policy
   */
  create(input: CreatePolicyInput): CustomPolicy {
    const id = uuidv4();
    const now = new Date();
    const policy: CustomPolicy = {
      ...input,
      id,
      forbiddenPatterns: input.forbiddenPatterns as readonly string[],
      requiredPatterns: input.requiredPatterns as readonly string[] | undefined,
      createdAt: now,
      updatedAt: now,
      isActive: true
    };
    policies.set(id, policy);
    return policy;
  },

  /**
   * Update an existing policy
   */
  update(id: string, updates: Partial<CreatePolicyInput>): CustomPolicy | null {
    const existing = policies.get(id);
    if (!existing) return null;

    const updated: CustomPolicy = {
      ...existing,
      ...updates,
      forbiddenPatterns: (updates.forbiddenPatterns ?? existing.forbiddenPatterns) as readonly string[],
      requiredPatterns: (updates.requiredPatterns ?? existing.requiredPatterns) as readonly string[] | undefined,
      updatedAt: new Date()
    };
    policies.set(id, updated);
    return updated;
  },

  /**
   * Delete a policy
   */
  delete(id: string): boolean {
    return policies.delete(id);
  },

  /**
   * Toggle policy active status
   */
  toggleActive(id: string): CustomPolicy | null {
    const existing = policies.get(id);
    if (!existing) return null;

    existing.isActive = !existing.isActive;
    existing.updatedAt = new Date();
    return existing;
  }
};
