/**
 * OSHAR MAARIF - API Service
 * Handles all communication with the backend
 */

import axios from 'axios';

const BASE_URL = __DEV__
  ? 'http://localhost:3001/api'
  : 'https://api.oshar-maarif.ai/api'; // Production URL

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  response => response.data,
  error => {
    const message = error.response?.data?.error || error.message || 'Network error';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

// ─── Meetings ────────────────────────────────────────────────────────────────

export const getMeetings = () =>
  apiClient.get('/meetings');

export const getMeetingById = (meetingId) =>
  apiClient.get(`/meetings/${meetingId}`);

export const refreshMeetings = () =>
  apiClient.post('/meetings/refresh');

// ─── Race Analysis ────────────────────────────────────────────────────────────

export const getRaceAnalysis = (meetingId, raceId, { bankroll = 1000, riskProfile = 'moderate' } = {}) =>
  apiClient.get(`/meetings/${meetingId}/races/${raceId}`, {
    params: { bankroll, riskProfile },
  });

// ─── Users ────────────────────────────────────────────────────────────────────

export const getUserProfile = (userId = 'demo-user') =>
  apiClient.get(`/users/${userId}`);

export const updateUserProfile = (userId = 'demo-user', data) =>
  apiClient.put(`/users/${userId}`, data);

export const getUserBets = (userId = 'demo-user', params = {}) =>
  apiClient.get(`/users/${userId}/bets`, { params });

export const placeBet = (userId = 'demo-user', betData) =>
  apiClient.post(`/users/${userId}/bets`, betData);

export const settleBet = (userId = 'demo-user', betId, settlementData) =>
  apiClient.put(`/users/${userId}/bets/${betId}`, settlementData);

export default apiClient;
