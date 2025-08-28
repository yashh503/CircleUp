import { ApiResponse, Chat, Event, Feedback, User, UserMatch } from '../types';

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:5000/api' 
  : 'https://your-production-api.com/api';

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    // Merge with options.headers if provided
    if (options.headers) {
      Object.assign(headers, options.headers as Record<string, string>);
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication
  async register(userData: {
    name: string;
    email: string;
    phone: string;
    password: string;
    age: number;
    city: string;
    interests: string[];
    bio: string;
    photoUrl?: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: { email: string; password: string }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async verifyPhone(): Promise<ApiResponse<{ phoneVerified: boolean }>> {
    return this.request('/auth/verify-phone', {
      method: 'POST',
    });
  }

  async verifyId(): Promise<ApiResponse<{ idVerified: boolean }>> {
    return this.request('/auth/verify-id', {
      method: 'POST',
    });
  }

  // Users
  async getProfile(): Promise<ApiResponse<{ user: User }>> {
    return this.request('/users/profile');
  }

  async updateProfile(updates: Partial<User>): Promise<ApiResponse<{ user: User }>> {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async getMatches(filters?: {
    eventId?: string;
    city?: string;
    ageRange?: string;
    groupSize?: string;
    interests?: string[];
  }): Promise<ApiResponse<{ matches: UserMatch[]; total: number }>> {
    const params = new URLSearchParams();
    if (filters?.eventId) params.append('eventId', filters.eventId);
    if (filters?.city) params.append('city', filters.city);
    if (filters?.ageRange) params.append('ageRange', filters.ageRange);
    if (filters?.groupSize) params.append('groupSize', filters.groupSize);
    if (filters?.interests) {
      filters.interests.forEach(interest => params.append('interests', interest));
    }

    return this.request(`/users/matches?${params.toString()}`);
  }

  async getUserProfile(userId: string): Promise<ApiResponse<{ user: User }>> {
    return this.request(`/users/${userId}`);
  }

  async searchUsers(filters?: {
    q?: string;
    city?: string;
    interests?: string[];
    minTrustScore?: number;
  }): Promise<ApiResponse<{ users: User[]; total: number }>> {
    const params = new URLSearchParams();
    if (filters?.q) params.append('q', filters.q);
    if (filters?.city) params.append('city', filters.city);
    if (filters?.interests) {
      filters.interests.forEach(interest => params.append('interests', interest));
    }
    if (filters?.minTrustScore) params.append('minTrustScore', filters.minTrustScore.toString());

    return this.request(`/users/search?${params.toString()}`);
  }

  async deactivateAccount(): Promise<ApiResponse<{ message: string }>> {
    return this.request('/users/profile', {
      method: 'DELETE',
    });
  }

  // Events
  async getEvents(filters?: {
    city?: string;
    category?: string;
    type?: string;
    groupSize?: string;
    date?: string;
    limit?: number;
    page?: number;
  }): Promise<ApiResponse<{
    events: Event[];
    pagination: {
      current: number;
      total: number;
      hasMore: boolean;
    };
  }>> {
    const params = new URLSearchParams();
    if (filters?.city) params.append('city', filters.city);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.groupSize) params.append('groupSize', filters.groupSize);
    if (filters?.date) params.append('date', filters.date);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.page) params.append('page', filters.page.toString());

    return this.request(`/events?${params.toString()}`);
  }

  async createEvent(eventData: {
    title: string;
    description: string;
    category: string;
    location: {
      name: string;
      address: string;
      city: string;
      coordinates?: { lat: number; lng: number };
    };
    dateTime: string;
    maxParticipants: number;
    duration: number;
    groupSize: '1:1' | 'small_group' | 'large_group';
    ageRange: { min: number; max: number };
    tags: string[];
    isPrivate: boolean;
    requiresApproval: boolean;
  }): Promise<ApiResponse<{ event: Event }>> {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async createInstantMeetup(meetupData: {
    title: string;
    description: string;
    category: string;
    location: {
      name: string;
      address: string;
      city: string;
    };
    dateTime: string;
    maxParticipants: number;
    groupSize: '1:1' | 'small_group';
  }): Promise<ApiResponse<{ event: Event }>> {
    return this.request('/events/instant', {
      method: 'POST',
      body: JSON.stringify(meetupData),
    });
  }

  async getEvent(eventId: string): Promise<ApiResponse<{ event: Event }>> {
    return this.request(`/events/${eventId}`);
  }

  async joinEvent(eventId: string): Promise<ApiResponse<{ event: Event }>> {
    return this.request(`/events/${eventId}/join`, {
      method: 'POST',
    });
  }

  async leaveEvent(eventId: string): Promise<ApiResponse<{ event: Event }>> {
    return this.request(`/events/${eventId}/leave`, {
      method: 'DELETE',
    });
  }

  async updateEvent(eventId: string, updates: Partial<Event>): Promise<ApiResponse<{ event: Event }>> {
    return this.request(`/events/${eventId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async cancelEvent(eventId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/events/${eventId}`, {
      method: 'DELETE',
    });
  }

  // External Events (Eventbrite via backend)
  async getExternalEvents(filters?: {
    city?: string;
    q?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<{
    events: Event[];
    pagination: { current: number; total: number; hasMore: boolean };
  }>> {
    const params = new URLSearchParams();
    if (filters?.city) params.append('city', filters.city);
    if (filters?.q) params.append('q', filters.q);
    if (filters?.page) params.append('page', String(filters.page));
    if (filters?.pageSize) params.append('pageSize', String(filters.pageSize));
    return this.request(`/events/external?${params.toString()}`);
  }

  // Chat
  async getChats(): Promise<ApiResponse<{ chats: Chat[] }>> {
    return this.request('/chat');
  }

  async createChat(chatData: {
    participants: string[];
    eventId?: string;
    title?: string;
  }): Promise<ApiResponse<{ chat: Chat }>> {
    return this.request('/chat', {
      method: 'POST',
      body: JSON.stringify(chatData),
    });
  }

  async getChatMessages(chatId: string): Promise<ApiResponse<{ chat: Chat; messages: any[] }>> {
    return this.request(`/chat/${chatId}`);
  }

  async sendMessage(chatId: string, messageData: {
    content: string;
    messageType?: 'text' | 'image' | 'location';
    mediaUrl?: string;
    location?: { lat: number; lng: number; name: string };
  }): Promise<ApiResponse<{ message: any }>> {
    return this.request(`/chat/${chatId}/messages`, {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async getEventChat(eventId: string): Promise<ApiResponse<{ chat: Chat }>> {
    return this.request(`/chat/event/${eventId}`, {
      method: 'POST',
    });
  }

  async markChatAsRead(chatId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/chat/${chatId}/read`, {
      method: 'PUT',
    });
  }

  async leaveChat(chatId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/chat/${chatId}`, {
      method: 'DELETE',
    });
  }

  // Feedback
  async submitFeedback(feedbackData: {
    toUser: string;
    event: string;
    rating: number;
    feedbackType: 'good_buddy' | 'flaky_buddy' | 'neutral';
    comment?: string;
    isAnonymous?: boolean;
  }): Promise<ApiResponse<{ feedback: Feedback }>> {
    return this.request('/feedback', {
      method: 'POST',
      body: JSON.stringify(feedbackData),
    });
  }

  async getReceivedFeedback(): Promise<ApiResponse<{
    feedback: Feedback[];
    summary: {
      totalFeedback: number;
      averageRating: number;
      feedbackBreakdown: {
        good_buddy: number;
        flaky_buddy: number;
        neutral: number;
      };
    };
  }>> {
    return this.request('/feedback/received');
  }

  async getGivenFeedback(): Promise<ApiResponse<{ feedback: Feedback[] }>> {
    return this.request('/feedback/given');
  }

  async getUserFeedback(userId: string): Promise<ApiResponse<{
    feedback: Feedback[];
    summary: {
      averageRating: number;
      totalFeedback: number;
      trustScoreBreakdown: any;
    };
  }>> {
    return this.request(`/feedback/user/${userId}`);
  }

  async getEventFeedback(eventId: string): Promise<ApiResponse<{ feedback: Feedback[] }>> {
    return this.request(`/feedback/event/${eventId}`);
  }

  async updateFeedback(feedbackId: string, updates: {
    rating?: number;
    feedbackType?: 'good_buddy' | 'flaky_buddy' | 'neutral';
    comment?: string;
  }): Promise<ApiResponse<{ feedback: Feedback }>> {
    return this.request(`/feedback/${feedbackId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteFeedback(feedbackId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/feedback/${feedbackId}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
export default apiService; 