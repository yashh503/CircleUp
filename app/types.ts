// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  city: string;
  interests: string[];
  bio: string;
  photoUrl?: string;
  phoneVerified: boolean;
  idVerified: boolean;
  trustScore: number;
  badges: string[];
  isActive: boolean;
  lastActive: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends Omit<User, 'email' | 'phone'> {}

// Event types
export interface Event {
  _id: string;
  title: string;
  description: string;
  type: 'scheduled' | 'instant';
  category: string;
  location: {
    name: string;
    address: string;
    city: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  dateTime: string;
  duration: number;
  maxParticipants: number;
  currentParticipants: number;
  groupSize: '1:1' | 'small_group' | 'large_group';
  ageRange: {
    min: number;
    max: number;
  };
  creator: UserProfile;
  participants: Participant[];
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  tags: string[];
  isPrivate: boolean;
  requiresApproval: boolean;
  createdAt: string;
  updatedAt: string;
  isFull: boolean;
  isPast: boolean;
  userStatus?: 'interested' | 'confirmed' | 'attended' | 'cancelled';
}

export interface Participant {
  user: UserProfile;
  status: 'interested' | 'confirmed' | 'attended' | 'cancelled';
  joinedAt: string;
}

// Chat types
export interface Chat {
  _id: string;
  type: 'direct' | 'group';
  participants: ChatParticipant[];
  event?: string;
  title?: string;
  lastMessage?: Message;
  unreadCount: number;
  isActive: boolean;
  lastActivity: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatParticipant {
  user: UserProfile;
  role: 'member' | 'admin';
  joinedAt: string;
  lastRead: string;
}

export interface Message {
  _id: string;
  sender: UserProfile;
  content: string;
  messageType: 'text' | 'image' | 'location';
  mediaUrl?: string;
  location?: {
    lat: number;
    lng: number;
    name: string;
  };
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Feedback types
export interface Feedback {
  _id: string;
  fromUser?: UserProfile;
  toUser: UserProfile;
  event: Event;
  rating: number;
  feedbackType: 'good_buddy' | 'flaky_buddy' | 'neutral';
  comment?: string;
  trustScoreChange: number;
  isAnonymous: boolean;
  createdAt: string;
  updatedAt: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current: number;
    total: number;
    hasMore: boolean;
  };
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Onboarding: undefined;
};

export type MainTabParamList = {
  Events: undefined;
  Matches: undefined;
  Chat: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface SignupForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  age: number;
  city: string;
  interests: string[];
  bio: string;
  photoUrl?: string;
}

export interface CreateEventForm {
  title: string;
  description: string;
  category: string;
  location: {
    name: string;
    address: string;
    city: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  dateTime: string;
  maxParticipants: number;
  duration: number;
  groupSize: '1:1' | 'small_group' | 'large_group';
  ageRange: {
    min: number;
    max: number;
  };
  tags: string[];
  isPrivate: boolean;
  requiresApproval: boolean;
}

export interface CreateInstantMeetupForm {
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
}

// Filter types
export interface EventFilters {
  city?: string;
  category?: string;
  type?: string;
  groupSize?: string;
  date?: string;
}

export interface UserFilters {
  city?: string;
  interests?: string[];
  minTrustScore?: number;
  ageRange?: {
    min: number;
    max: number;
  };
}

// Match types
export interface UserMatch extends UserProfile {
  matchScore: number;
  sharedEvents?: any
}

// Constants
export const INTERESTS = [
  'Coffee & Tea',
  'Food & Dining',
  'Sports & Fitness',
  'Music & Concerts',
  'Art & Culture',
  'Technology',
  'Travel',
  'Books & Reading',
  'Gaming',
  'Outdoor Activities',
  'Photography',
  'Cooking',
  'Dancing',
  'Networking',
  'Volunteering',
  'Language Exchange',
  'Board Games',
  'Movies & TV'
] as const;

export const EVENT_CATEGORIES = INTERESTS;

export const GROUP_SIZES = [
  { value: '1:1', label: 'One-on-One' },
  { value: 'small_group', label: 'Small Group (2-6)' },
  { value: 'large_group', label: 'Large Group (7+)' }
] as const;

export const EVENT_TYPES = [
  { value: 'scheduled', label: 'Scheduled Event' },
  { value: 'instant', label: 'Instant Meetup' }
] as const; 