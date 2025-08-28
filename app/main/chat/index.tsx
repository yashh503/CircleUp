import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from "../../contexts/ThemeContext";
import apiService from '../../services/api';
import { Chat } from '../../types';

export default function ChatScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useRouter();
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const loadChats = async () => {
    try {
      const response = await apiService.getChats();
      
      if (response.success && response.data) {
        setChats(response.data.chats);
      }
    } catch (error) {
      console.error('Error loading chats:', error);
      Alert.alert('Error', 'Failed to load chats');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadChats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadChats();
  };

  const renderChatItem = ({ item }: { item: Chat }) => {
    const lastMessage = item.lastMessage;
    const unreadCount = item.unreadCount || 0;
    
    // Get participant names for display
    const getChatTitle = () => {
      if (item.title) return item.title;
      
      // For event chats, show event name (event field is populated by backend)
      if (item.event && typeof item.event === 'object' && 'title' in item.event) {
        return `Event: ${(item.event as any).title}`;
      }
      
      if (item.type === 'direct' && item.participants && Array.isArray(item.participants)) {
        // For direct chats, show the other person's name
        const otherParticipant = item.participants.find(p => 
          p.user && typeof p.user === 'object' && p.user._id !== user?._id
        );
        if (otherParticipant?.user && typeof otherParticipant.user === 'object') {
          return otherParticipant.user.name || 'Unknown User';
        }
      }
      
      const participantCount = Array.isArray(item.participants) ? item.participants.length : item.participants || 0;
      return `Chat with ${participantCount} people`;
    };
    
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => {
          router.push({
            pathname: '/main/chat/conversation',
            params: {
              chatId: item._id,
              chatTitle: getChatTitle(),
              participantName: getChatTitle()
            }
          });
        }}
      >
        <View style={[styles.row, styles.alignCenter]}>
          {/* Chat Avatar */}
          <View style={styles.avatarLg}>
            <Ionicons 
              name={item.type === 'direct' ? 'person' : 'people'} 
              size={24} 
              color="#eb2563" 
            />
          </View>

          {/* Chat Info */}
          <View style={{ flex: 1 }}>
            <View style={[styles.row, styles.alignCenter, styles.spaceBetween, styles.mb1]}>
              <Text style={styles.cardTitle}>
                {getChatTitle()}
              </Text>
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              )}
            </View>

            {/* Last Message */}
            {lastMessage ? (
              <View style={[styles.row, styles.alignCenter, styles.spaceBetween]}>
                <Text 
                  style={[styles.lastMessage, unreadCount > 0 ? styles.lastMessageUnread : styles.lastMessageRead]}
                  numberOfLines={1}
                >
                  {lastMessage.content}
                </Text>
                <Text style={styles.timeText}>
                  {new Date(item.lastActivity).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </Text>
              </View>
            ) : (
              <Text style={styles.mutedSmall}>No messages yet</Text>
            )}

            {/* Chat Type Badge */}
            <View style={[styles.row, styles.alignCenter, styles.mt2]}>
              <View style={[styles.badge, item.type === 'direct' ? styles.badgeSecondary : styles.badgePrimary]}>
                <Text style={[styles.badgeText, item.type === 'direct' ? styles.badgeTextSecondary : styles.badgeTextPrimary]}>
                  {item.type === 'direct' ? 'Direct' : 'Group'}
                </Text>
              </View>
              
              {item.event && (
                <View style={[styles.badge, styles.badgeSuccess, styles.ml2]}>
                  <Text style={styles.badgeSuccessText}>Event Chat</Text>
                </View>
              )}
              
              {/* Show participant count for group chats */}
              {item.type === 'group' && (
                <View style={[styles.badge, styles.badgeInfo, styles.ml2]}>
                  <Text style={styles.badgeInfoText}>
                    {Array.isArray(item.participants) ? item.participants.length : item.participants || 0} people
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.empty}>
      <Ionicons name="chatbubbles-outline" size={64} color="#94a3b8" />
      <Text style={styles.emptyTitle}>No Conversations Yet</Text>
      <Text style={styles.emptyText}>
        Start chatting with people you meet at events! Join events to unlock chat features.
      </Text>
    </View>
  );

  if (isLoading && chats.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#eb2563" />
        <Text style={styles.loadingText}>Loading conversations...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSubtitle}>Stay connected with your event buddies</Text>
      </View>

      {/* Chats List */}
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* New Chat Button */}
      {chats.length > 0 && (
        <View style={styles.fabWrapper}>
          <TouchableOpacity
            style={styles.fab}
            onPress={() => {
              // For now, show an alert that directs users to matches
              Alert.alert(
                'Start a Chat', 
                'Go to the Matches tab to start chatting with people you\'re interested in!',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Go to Matches', onPress: () => router.push('/main/matches') }
                ]
              );
            }}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    // backgroundColor: theme.colors.card,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.cardBorder,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.textPrimary,
  },
  headerSubtitle: {
    color: theme.colors.textMuted,
    marginTop: 4,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    // marginHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    ...theme.shadows.card,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  alignCenter: {
    alignItems: "center",
  },
  spaceBetween: {
    justifyContent: "space-between",
  },
  mb1: {
    marginBottom: theme.spacing.xs,
  },
  avatarLg: {
    width: 48,
    height: 48,
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: theme.spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  unreadBadge: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 20,
    alignItems: "center",
  },
  unreadBadgeText: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  lastMessage: {
    fontSize: 14,
    color: theme.colors.textMuted,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  lastMessageUnread: {
    color: theme.colors.textPrimary,
    fontWeight: "500",
  },
  lastMessageRead: {
    color: theme.colors.textMuted,
  },
  timeText: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgePrimary: {
    backgroundColor: '#ef5484',
  },
  badgeSecondary: {
    backgroundColor: '#e2e8f0',
  },
  badgeSuccess: {
    backgroundColor: '#dcfce7',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  badgeTextPrimary: {
    color: '#ffffff',
  },
  badgeTextSecondary: {
    color: '#334155 ',
  },
  badgeSuccessText: {
    color: '#16a34a',
    fontWeight: '500',
    fontSize: 12,
  },
  ml2: {
    marginLeft: 8,
  },
  mt2: {
    marginTop: 8,
  },
  mutedSmall: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontStyle: "italic",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    color: theme.colors.textSecondary,
    marginTop: 16,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: theme.colors.textSecondary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    color: theme.colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  fabWrapper: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  fab: {
    width: 56,
    height: 56,
    backgroundColor: '#eb2563',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  badgeInfo: {
    backgroundColor: '#e0f2fe',
  },
  badgeInfoText: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '500',
  },
}); 