/**
 * ============================================================================
 * POLICY SAFE POST TYPES - FRONTEND APPLICATION
 * ============================================================================
 */

const API_BASE = '/api';

// State
let currentPlatform = 'all';
let policies = [];

// DOM Elements
const postContent = document.getElementById('post-content');
const charCount = document.getElementById('char-count');
const verifyBtn = document.getElementById('verify-btn');
const resultsContainer = document.getElementById('results-container');
const contentStats = document.getElementById('content-stats');
const policiesList = document.getElementById('policies-list');
const policyModal = document.getElementById('policy-modal');
const policyForm = document.getElementById('policy-form');

// ============================================================================
// NAVIGATION
// ============================================================================

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    // Update views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');
    
    // Load data if needed
    if (view === 'policies') {
      loadPolicies();
    }
  });
});

// ============================================================================
// CHARACTER COUNTER
// ============================================================================

postContent.addEventListener('input', () => {
  const length = postContent.value.length;
  charCount.textContent = length;
  
  // Update stats in real-time
  if (length > 0) {
    updateContentStats(postContent.value);
    contentStats.classList.remove('hidden');
  } else {
    contentStats.classList.add('hidden');
  }
});

function updateContentStats(content) {
  document.getElementById('stat-length').textContent = content.length;
  document.getElementById('stat-words').textContent = content.split(/\s+/).filter(w => w.length > 0).length;
  document.getElementById('stat-hashtags').textContent = (content.match(/#\w+/g) || []).length;
  document.getElementById('stat-mentions').textContent = (content.match(/@\w+/g) || []).length;
  document.getElementById('stat-urls').textContent = (content.match(/https?:\/\/\S+/g) || []).length;
}

// ============================================================================
// PLATFORM SELECTION
// ============================================================================

document.querySelectorAll('.platform-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.platform-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentPlatform = chip.dataset.platform;
  });
});

// ============================================================================
// VERIFICATION
// ============================================================================

verifyBtn.addEventListener('click', async () => {
  const content = postContent.value.trim();
  
  if (!content) {
    showError('Please enter some content to verify');
    return;
  }
  
  verifyBtn.disabled = true;
  verifyBtn.innerHTML = '<span class="btn-icon">⏳</span> Verifying...';
  
  try {
    const response = await fetch(`${API_BASE}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, platform: currentPlatform })
    });
    
    const data = await response.json();
    
    if (data.success) {
      renderResults(data.data);
    } else {
      showError(data.error);
    }
  } catch (error) {
    showError('Failed to verify content. Please try again.');
    console.error(error);
  } finally {
    verifyBtn.disabled = false;
    verifyBtn.innerHTML = '<span class="btn-icon">🔍</span> Verify Post';
  }
});

function renderResults(data) {
  if (currentPlatform === 'all') {
    // Multi-platform results
    const platforms = ['twitter', 'instagram', 'linkedin', 'tiktok'];
    const platformIcons = {
      twitter: '𝕏',
      instagram: '📷',
      linkedin: '💼',
      tiktok: '🎵'
    };
    
    let html = `
      <div class="results-summary ${data.safeForAll ? 'safe' : 'unsafe'}">
        <div class="summary-icon">${data.safeForAll ? '✅' : '⚠️'}</div>
        <div class="summary-text">
          ${data.safeForAll 
            ? 'Your post is safe for all platforms!' 
            : `Issues found on ${data.unsafePlatforms.length} platform(s)`}
        </div>
      </div>
    `;
    
    platforms.forEach(platform => {
      const result = data.results[platform];
      const isSafe = result.success;
      
      html += `
        <div class="platform-result ${isSafe ? 'safe' : 'unsafe'}">
          <div class="platform-result-header">
            <div class="platform-name">
              <span>${platformIcons[platform]}</span>
              ${platform.charAt(0).toUpperCase() + platform.slice(1)}
            </div>
            <span class="status-badge ${isSafe ? 'safe' : 'unsafe'}">
              ${isSafe ? 'Safe' : 'Violations'}
            </span>
          </div>
          ${!isSafe ? renderErrors(result.errors) : '<p style="color: var(--success); font-size: 0.85rem;">No issues detected</p>'}
        </div>
      `;
    });
    
    resultsContainer.innerHTML = html;
  } else {
    // Single platform result
    const isSafe = data.valid;
    
    resultsContainer.innerHTML = `
      <div class="platform-result ${isSafe ? 'safe' : 'unsafe'}" style="margin-bottom: 0;">
        <div class="platform-result-header">
          <div class="platform-name">
            ${data.platform.charAt(0).toUpperCase() + data.platform.slice(1)} Verification
          </div>
          <span class="status-badge ${isSafe ? 'safe' : 'unsafe'}">
            ${isSafe ? 'Safe' : 'Violations'}
          </span>
        </div>
        ${!isSafe ? renderErrors(data.errors) : '<p style="color: var(--success); font-size: 0.85rem;">✓ Your post passes all guidelines for this platform</p>'}
        ${data.warnings && data.warnings.length > 0 ? renderWarnings(data.warnings) : ''}
      </div>
    `;
  }
  
  // Add summary styles
  const style = document.createElement('style');
  style.textContent = `
    .results-summary {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.25rem;
      border-radius: var(--radius-md);
      margin-bottom: 1rem;
      font-weight: 500;
    }
    .results-summary.safe {
      background: var(--success-bg);
      border: 1px solid var(--success);
      color: var(--success);
    }
    .results-summary.unsafe {
      background: var(--warning-bg);
      border: 1px solid var(--warning);
      color: var(--warning);
    }
    .summary-icon {
      font-size: 1.5rem;
    }
  `;
  document.head.appendChild(style);
}

function renderErrors(errors) {
  if (!errors || errors.length === 0) return '';
  
  return `
    <ul class="error-list">
      ${errors.map(err => `
        <li class="error-item">
          <span class="error-icon">❌</span>
          <div>
            <strong>${err.code}</strong>: ${err.message}
            ${err.suggestion ? `<span class="error-suggestion">💡 ${err.suggestion}</span>` : ''}
          </div>
        </li>
      `).join('')}
    </ul>
  `;
}

function renderWarnings(warnings) {
  return `
    <div class="warnings" style="margin-top: 1rem; padding: 0.75rem; background: var(--warning-bg); border-radius: var(--radius-sm);">
      ${warnings.map(w => `<p style="color: var(--warning); font-size: 0.85rem;">⚠️ ${w}</p>`).join('')}
    </div>
  `;
}

function showError(message) {
  resultsContainer.innerHTML = `
    <div class="error-message" style="padding: 1rem; background: var(--error-bg); border: 1px solid var(--error); border-radius: var(--radius-md); color: var(--error);">
      ❌ ${message}
    </div>
  `;
}

// ============================================================================
// POLICIES MANAGEMENT
// ============================================================================

async function loadPolicies() {
  try {
    const response = await fetch(`${API_BASE}/policies`);
    const data = await response.json();
    
    if (data.success) {
      policies = data.data;
      renderPolicies();
    }
  } catch (error) {
    console.error('Failed to load policies:', error);
  }
}

function renderPolicies() {
  if (policies.length === 0) {
    policiesList.innerHTML = `
      <div class="empty-state" style="text-align: center; padding: 3rem; color: var(--text-muted);">
        <p>No policies found. Create one to get started!</p>
      </div>
    `;
    return;
  }
  
  policiesList.innerHTML = policies.map(policy => `
    <div class="policy-card" data-id="${policy.id}">
      <div class="policy-card-header">
        <div class="policy-card-title">${escapeHtml(policy.name)}</div>
        <span class="policy-platform-badge">${policy.platform}</span>
      </div>
      <p class="policy-description">${escapeHtml(policy.description || 'No description')}</p>
      <div class="policy-stats">
        <span class="policy-stat">📏 <strong>${policy.maxLength}</strong> max chars</span>
        ${policy.maxHashtags ? `<span class="policy-stat"># <strong>${policy.maxHashtags}</strong> hashtags</span>` : ''}
        ${policy.maxMentions ? `<span class="policy-stat">@ <strong>${policy.maxMentions}</strong> mentions</span>` : ''}
      </div>
      <div class="policy-forbidden">
        ${policy.forbiddenPatterns.slice(0, 8).map(p => `<span class="forbidden-tag">${escapeHtml(p)}</span>`).join('')}
        ${policy.forbiddenPatterns.length > 8 ? `<span class="forbidden-tag">+${policy.forbiddenPatterns.length - 8} more</span>` : ''}
      </div>
      <div class="policy-actions">
        <button class="policy-action-btn use-policy" data-id="${policy.id}">Use for Verification</button>
        <button class="policy-action-btn delete" data-id="${policy.id}">Delete</button>
      </div>
    </div>
  `).join('');
  
  // Add event listeners
  document.querySelectorAll('.use-policy').forEach(btn => {
    btn.addEventListener('click', () => usePolicy(btn.dataset.id));
  });
  
  document.querySelectorAll('.policy-action-btn.delete').forEach(btn => {
    btn.addEventListener('click', () => deletePolicy(btn.dataset.id));
  });
}

function usePolicy(id) {
  // Switch to verify view with this policy
  alert(`To use this custom policy, verify posts via API with policyId: ${id}`);
}

async function deletePolicy(id) {
  if (!confirm('Are you sure you want to delete this policy?')) return;
  
  try {
    const response = await fetch(`${API_BASE}/policies/${id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      loadPolicies();
    }
  } catch (error) {
    console.error('Failed to delete policy:', error);
  }
}

// Create Policy Modal
document.getElementById('create-policy-btn').addEventListener('click', () => {
  policyModal.classList.remove('hidden');
});

document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => {
    policyModal.classList.add('hidden');
    policyForm.reset();
  });
});

policyModal.addEventListener('click', (e) => {
  if (e.target === policyModal) {
    policyModal.classList.add('hidden');
    policyForm.reset();
  }
});

policyForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = {
    name: document.getElementById('policy-name').value,
    platform: document.getElementById('policy-platform').value,
    description: document.getElementById('policy-description').value,
    maxLength: parseInt(document.getElementById('policy-max-length').value),
    forbiddenPatterns: document.getElementById('policy-forbidden').value
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0),
    maxHashtags: parseInt(document.getElementById('policy-hashtags').value) || undefined,
    maxMentions: parseInt(document.getElementById('policy-mentions').value) || undefined,
    maxUrls: parseInt(document.getElementById('policy-urls').value) || undefined
  };
  
  try {
    const response = await fetch(`${API_BASE}/policies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    if (response.ok) {
      policyModal.classList.add('hidden');
      policyForm.reset();
      loadPolicies();
    } else {
      const data = await response.json();
      alert(data.error || 'Failed to create policy');
    }
  } catch (error) {
    console.error('Failed to create policy:', error);
    alert('Failed to create policy');
  }
});

// ============================================================================
// UTILITIES
// ============================================================================

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============================================================================
// INITIALIZE
// ============================================================================

// Pre-fill with example content
postContent.value = "🚀 Excited to share my latest project! Check it out at https://example.com #coding #typescript @devs";
postContent.dispatchEvent(new Event('input'));

console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   🛡️  Policy Safe Post Types - Frontend Loaded                 ║
║                                                                ║
║   Compile-Time Verification System for Social Media Posts     ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
`);
