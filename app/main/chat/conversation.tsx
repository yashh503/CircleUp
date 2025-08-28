import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from "../../contexts/AuthContext";
import { useSocket } from "../../contexts/SocketContext";
import { useTheme } from "../../contexts/ThemeContext";
import apiService from '../../services/api';
import { Chat } from '../../types';

interface ChatMessage {
  _id: string;
  sender: {
    _id: string;
    name: string;
    photoUrl?: string;
  };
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

export default function ChatConversationScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useRouter();
  const { user } = useAuth();
  const { socket, isConnected, joinChat, leaveChat, sendTyping, sendStopTyping } = useSocket();
  const { chatId, chatTitle, participantName, isEventChat } = useLocalSearchParams();
  
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isEventChatMode = isEventChat === 'true';

  const loadChat = async () => {
    try {
      const response = await apiService.getChatMessages(chatId as string);
      
      if (response.success && response.data) {
        setChat(response.data.chat);
        setMessages(response.data.messages || []);
      }
    } catch (error) {
      console.error('Error loading chat:', error);
      Alert.alert('Error', 'Failed to load chat');
    } finally {
      setIsLoading(false);
    }
  };

  // Join chat room when component mounts
  useEffect(() => {
    if (chatId && isConnected) {
      joinChat(chatId as string);
    }
  }, [chatId, isConnected, joinChat]);

  // Leave chat room when component unmounts
  useEffect(() => {
    return () => {
      if (chatId) {
        leaveChat(chatId as string);
      }
    };
  }, [chatId, leaveChat]);

  // Set up WebSocket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (data: { chatId: string; message: ChatMessage }) => {
      if (data.chatId === chatId) {
        setMessages(prev => [...prev, data.message]);
        
        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    };

    const handleUserTyping = (data: { chatId: string; userId: string; userName: string }) => {
      if (data.chatId === chatId && data.userId !== user?._id) {
        setTypingUsers(prev => new Set(prev).add(data.userName));
      }
    };

    const handleUserStopTyping = (data: { chatId: string; userId: string; userName: string }) => {
      if (data.chatId === chatId && data.userId !== user?._id) {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(data.userName);
          return newSet;
        });
      }
    };

    const handleParticipantJoined = (data: { chatId: string; userId: string; userName: string }) => {
      if (data.chatId === chatId && isEventChatMode) {
        // Show system message for event chats
        const systemMessage: ChatMessage = {
          _id: `system-${Date.now()}`,
          sender: {
            _id: 'system',
            name: 'System',
            photoUrl: undefined
          },
          content: `${data.userName} joined the event chat`,
          messageType: 'text',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isRead: true
        };
        setMessages(prev => [...prev, systemMessage]);
      }
    };

    const handleParticipantLeft = (data: { chatId: string; userId: string; userName: string }) => {
      if (data.chatId === chatId && isEventChatMode) {
        // Show system message for event chats
        const systemMessage: ChatMessage = {
          _id: `system-${Date.now()}`,
          sender: {
            _id: 'system',
            name: 'System',
            photoUrl: undefined
          },
          content: `${data.userName} left the event chat`,
          messageType: 'text',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isRead: true
        };
        setMessages(prev => [...prev, systemMessage]);
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stop_typing', handleUserStopTyping);
    socket.on('participant_joined', handleParticipantJoined);
    socket.on('participant_left', handleParticipantLeft);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stop_typing', handleUserStopTyping);
      socket.off('participant_joined', handleParticipantJoined);
      socket.off('participant_left', handleParticipantLeft);
    };
  }, [socket, chatId, user?._id, isEventChatMode]);

  useEffect(() => {
    if (chatId) {
      loadChat();
    }
  }, [chatId]);

  // Handle typing indicators
  const handleTyping = useCallback((text: string) => {
    setNewMessage(text);
    
    if (!isTyping) {
      setIsTyping(true);
      sendTyping(chatId as string);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendStopTyping(chatId as string);
    }, 1000);
  }, [chatId, isTyping, sendTyping, sendStopTyping]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !chatId) return;

    setIsSending(true);
    
    // Stop typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    setIsTyping(false);
    sendStopTyping(chatId as string);

    try {
      const response = await apiService.sendMessage(chatId as string, {
        content: newMessage.trim(),
        messageType: 'text'
      });

      if (response.success && response.data) {
        // Message will be received via WebSocket
        setNewMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isOwnMessage = item.sender._id === user?._id;
    const isSystemMessage = item.sender._id === 'system';
    
    // System messages for event chats
    if (isSystemMessage) {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessageText}>
            {item.content}
          </Text>
          <Text style={styles.systemMessageTime}>
            {new Date(item.createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </Text>
        </View>
      );
    }
    
    return (
      <View style={[
        styles.messageContainer,
        isOwnMessage ? styles.ownMessage : styles.otherMessage
      ]}>
        {!isOwnMessage && (
          <View style={styles.messageAvatar}>
            <Ionicons name="person" size={16} color="#eb2563" />
          </View>
        )}
        
        <View style={[
          styles.messageBubble,
          isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble
        ]}>
          <Text style={[
            styles.messageText,
            isOwnMessage ? styles.ownMessageText : styles.otherMessageText
          ]}>
            {item.content}
          </Text>
          <Text style={[
            styles.messageTime,
            isOwnMessage ? styles.ownMessageTime : styles.otherMessageTime
          ]}>
            {new Date(item.createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </Text>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (typingUsers.size === 0) return null;

    const typingNames = Array.from(typingUsers).join(', ');
    return (
      <View style={styles.typingIndicator}>
        <Text style={styles.typingText}>
          {typingNames} {typingUsers.size === 1 ? 'is' : 'are'} typing...
        </Text>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.empty}>
      <Ionicons name="chatbubbles-outline" size={64} color="#94a3b8" />
      <Text style={styles.emptyTitle}>
        {isEventChatMode ? 'Start the Event Discussion' : 'Start the Conversation'}
      </Text>
      <Text style={styles.emptyText}>
        {isEventChatMode 
          ? `Be the first to start chatting about this event! Share your thoughts, ask questions, or coordinate with other participants.`
          : `Send the first message to ${participantName || 'your match'}!`
        }
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#eb2563" />
        <Text style={styles.loadingText}>Loading conversation...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.screen} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>
            {chatTitle || participantName || 'Chat'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {isEventChatMode ? (
              <>
                Event Chat • {chat?.participants || 0} participants
                {!isConnected && ' • Offline'}
              </>
            ) : (
              <>
                {chat?.type === 'direct' ? 'Direct Message' : 'Group Chat'}
                {!isConnected && ' • Offline'}
              </>
            )}
          </Text>
        </View>

        {/* Event Chat Participants Button */}
        {isEventChatMode && (
          <TouchableOpacity 
            style={styles.participantsButton}
            onPress={() => {
              Alert.alert(
                'Event Participants',
                `This event has ${chat?.participants || 0} participants.\n\nYou can see all participants in the event details.`,
                [{ text: 'OK' }]
              );
            }}
          >
            <Ionicons name="people" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Event Info Section for Event Chats */}
      {isEventChatMode && chat?.event && (
        <View style={styles.eventInfoSection}>
          <View style={styles.eventInfoHeader}>
            <Ionicons name="calendar" size={20} color={theme.colors.primary} />
            <Text style={styles.eventInfoTitle}>Event Information</Text>
          </View>
          <Text style={styles.eventInfoText}>
            This is a group chat for event participants. Share updates, ask questions, and coordinate with other attendees!
          </Text>
        </View>
      )}

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        // keyExtractor={(item) => item._id}
        contentContainerStyle={[
          styles.messagesContainer,
          messages.length === 0 && styles.emptyMessagesContainer
        ]}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Typing Indicator */}
      {renderTypingIndicator()}

      {/* Message Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={newMessage}
          onChangeText={handleTyping}
          placeholder="Type a message..."
          placeholderTextColor={theme.colors.textMuted}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!newMessage.trim() || isSending) && styles.sendButtonDisabled
          ]}
          onPress={sendMessage}
          disabled={!newMessage.trim() || isSending}
        >
          {isSending ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Ionicons name="send" size={20} color="white" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.cardBorder,
      backgroundColor: theme.colors.card,
    },
    backButton: {
      marginRight: theme.spacing.md,
      padding: 4,
    },
    headerInfo: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.colors.textPrimary,
    },
    headerSubtitle: {
      fontSize: 14,
      color: theme.colors.textMuted,
      marginTop: 2,
    },
    participantsButton: {
      marginLeft: theme.spacing.md,
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme.colors.backgroundSecondary,
    },
    messagesContainer: {
      padding: theme.spacing.md,
      flexGrow: 1,
    },
    emptyMessagesContainer: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    messageContainer: {
      flexDirection: 'row',
      marginBottom: theme.spacing.md,
      alignItems: 'flex-end',
    },
    ownMessage: {
      justifyContent: 'flex-end',
    },
    otherMessage: {
      justifyContent: 'flex-start',
    },
    messageAvatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.backgroundSecondary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.sm,
    },
    messageBubble: {
      maxWidth: '80%',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: 20,
    },
    ownMessageBubble: {
      backgroundColor: theme.colors.primary,
      borderBottomRightRadius: 8,
    },
    otherMessageBubble: {
      backgroundColor: theme.colors.card,
      borderBottomLeftRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
    },
    messageText: {
      fontSize: 16,
      lineHeight: 20,
    },
    ownMessageText: {
      color: 'white',
    },
    otherMessageText: {
      color: theme.colors.textPrimary,
    },
    messageTime: {
      fontSize: 12,
      marginTop: 4,
      textAlign: 'right',
    },
    ownMessageTime: {
      color: 'rgba(255, 255, 255, 0.7)',
    },
    otherMessageTime: {
      color: theme.colors.textMuted,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.colors.cardBorder,
      backgroundColor: theme.colors.card,
    },
    textInput: {
      flex: 1,
      backgroundColor: theme.colors.background,
      borderRadius: 20,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      paddingTop: theme.spacing.sm,
      maxHeight: 100,
      fontSize: 16,
      color: theme.colors.textPrimary,
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
      marginRight: theme.spacing.sm,
    },
    sendButton: {
      width: 40,
      height: 40,
      backgroundColor: theme.colors.primary,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendButtonDisabled: {
      backgroundColor: theme.colors.textMuted,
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
    typingIndicator: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.card,
      borderTopWidth: 1,
      borderTopColor: theme.colors.cardBorder,
    },
    typingText: {
      fontSize: 14,
      color: theme.colors.textMuted,
    },
    eventInfoSection: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.backgroundSecondary,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.cardBorder,
    },
    eventInfoHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    eventInfoTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      marginLeft: theme.spacing.sm,
    },
    eventInfoText: {
      fontSize: 14,
      color: theme.colors.textMuted,
      lineHeight: 20,
    },
    systemMessageContainer: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      marginBottom: theme.spacing.md,
      alignSelf: 'center',
    },
    systemMessageText: {
      fontSize: 14,
      color: theme.colors.textMuted,
      backgroundColor: theme.colors.backgroundSecondary,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
    },
    systemMessageTime: {
      fontSize: 12,
      marginLeft: theme.spacing.sm,
      color: theme.colors.textMuted,
    },
  }); 