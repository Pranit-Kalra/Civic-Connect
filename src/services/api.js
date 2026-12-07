/**
 * CivicConnect REST API Service
 * Handles asynchronous data fetching via standard fetch() API
 * with localStorage caching and resilience fallback.
 */

const API_BASE_URL = '/api';

// Helper to simulate realistic network delay for async actions
const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  /**
   * Fetch all reported civic issues from /api/issues.json
   */
  async getIssues() {
    try {
      console.log(`%c[API] GET ${API_BASE_URL}/issues.json`, 'color: #2563eb; font-weight: bold;');
      const response = await fetch(`${API_BASE_URL}/issues.json`);
      if (!response.ok) {
        throw new Error(`Failed to fetch issues: ${response.status} ${response.statusText}`);
      }
      const remoteIssues = await response.json();

      // Check if user has saved modified/created issues in localStorage
      const localData = localStorage.getItem('civic_issues');
      if (localData) {
        try {
          const parsedLocal = JSON.parse(localData);
          if (Array.isArray(parsedLocal) && parsedLocal.length > 0) {
            return parsedLocal;
          }
        } catch (e) {
          console.warn('[API] Could not parse local issues cache, using remote data', e);
        }
      }

      // Sync fetched issues to localStorage cache
      localStorage.setItem('civic_issues', JSON.stringify(remoteIssues));
      return remoteIssues;
    } catch (error) {
      console.error('[API Error] Fetching issues failed, checking cache:', error);
      const local = localStorage.getItem('civic_issues');
      return local ? JSON.parse(local) : [];
    }
  },

  /**
   * Fetch municipal resolvers directory from /api/resolvers.json
   */
  async getResolvers() {
    try {
      console.log(`%c[API] GET ${API_BASE_URL}/resolvers.json`, 'color: #059669; font-weight: bold;');
      const response = await fetch(`${API_BASE_URL}/resolvers.json`);
      if (!response.ok) {
        throw new Error(`Failed to fetch resolvers: ${response.status}`);
      }
      const remoteResolvers = await response.json();

      const localData = localStorage.getItem('civic_resolvers');
      if (localData) {
        try {
          const parsed = JSON.parse(localData);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch (e) {
          console.warn('[API] Error parsing local resolvers', e);
        }
      }

      localStorage.setItem('civic_resolvers', JSON.stringify(remoteResolvers));
      return remoteResolvers;
    } catch (error) {
      console.error('[API Error] Resolvers fetch error:', error);
      const local = localStorage.getItem('civic_resolvers');
      return local ? JSON.parse(local) : [];
    }
  },

  /**
   * Fetch municipal departments from /api/departments.json
   */
  async getDepartments() {
    try {
      console.log(`%c[API] GET ${API_BASE_URL}/departments.json`, 'color: #7c3aed; font-weight: bold;');
      const response = await fetch(`${API_BASE_URL}/departments.json`);
      if (!response.ok) {
        throw new Error(`Failed to fetch departments: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('[API Error] Departments fetch error:', error);
      return [];
    }
  },

  /**
   * Fetch registered citizen users from /api/users.json
   */
  async getUsers() {
    try {
      console.log(`%c[API] GET ${API_BASE_URL}/users.json`, 'color: #d97706; font-weight: bold;');
      const response = await fetch(`${API_BASE_URL}/users.json`);
      let remoteUsers = [];
      if (response.ok) {
        remoteUsers = await response.json();
      }

      const localData = localStorage.getItem('civic_users');
      if (localData) {
        try {
          const parsed = JSON.parse(localData);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        } catch (e) {
          console.warn('[API] Error parsing local users', e);
        }
      }

      localStorage.setItem('civic_users', JSON.stringify(remoteUsers));
      return remoteUsers;
    } catch (error) {
      console.error('[API Error] Users fetch error:', error);
      const local = localStorage.getItem('civic_users');
      return local ? JSON.parse(local) : [];
    }
  },

  /**
   * Fetch public municipal bulletins & advisories
   */
  async getAnnouncements() {
    try {
      console.log(`%c[API] GET ${API_BASE_URL}/announcements.json`, 'color: #0284c7; font-weight: bold;');
      const response = await fetch(`${API_BASE_URL}/announcements.json`);
      if (!response.ok) {
        throw new Error(`Failed to fetch announcements: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('[API Error] Announcements fetch error:', error);
      return [];
    }
  },

  /**
   * Simulate POST /api/issues to submit a new civic issue
   */
  async createIssue(issueData) {
    await delay(250);
    console.log(`%c[API] POST ${API_BASE_URL}/issues [Created: #${issueData.id}]`, 'color: #10b981; font-weight: bold;', issueData);
    return { success: true, data: issueData };
  },

  /**
   * Simulate PATCH /api/issues/:id to update issue status and notes
   */
  async updateIssueStatus(issueId, newStatus, resolutionNote = '') {
    await delay(200);
    console.log(`%c[API] PATCH ${API_BASE_URL}/issues/${issueId} -> ${newStatus}`, 'color: #3b82f6; font-weight: bold;', { newStatus, resolutionNote });
    return { success: true, issueId, newStatus, resolutionNote };
  },

  /**
   * Simulate PATCH /api/issues/:id/assign to assign a department resolver
   */
  async assignResolver(issueId, resolverName, resolverId) {
    await delay(200);
    console.log(`%c[API] PATCH ${API_BASE_URL}/issues/${issueId}/assign -> ${resolverName}`, 'color: #8b5cf6; font-weight: bold;');
    return { success: true, issueId, resolverName, resolverId };
  },

  /**
   * Simulate POST /api/users to register a new user
   */
  async registerUser(userData) {
    await delay(250);
    console.log(`%c[API] POST ${API_BASE_URL}/users [Registered: ${userData.name}]`, 'color: #10b981; font-weight: bold;', userData);
    return { success: true, data: userData };
  }
};

export default api;
