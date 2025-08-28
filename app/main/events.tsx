import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../contexts/ThemeContext";
import apiService from "../services/api";
import { Event } from "../types";

export default function Events() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [expanded, setExpanded] = useState(false);

  const router = useRouter();

  const loadEvents = async (pageNum = 1, refresh = false) => {
    try {
      const response = await apiService.getEvents({ limit: 20, page: pageNum });

      if (response.success && response.data && response.data.events) {
        if (refresh || pageNum === 1) {
          setEvents(response.data.events);
        } else {
          setEvents((prev) => [...prev, ...response.data.events]);
        }
        setHasMore(response.data.pagination?.hasMore ?? false);
        setPage(pageNum);
      }
    } catch (error) {
      console.error("Error loading events:", error);
      Alert.alert("Error", "Failed to load events");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEvents(1, true);
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadEvents(1, true);
  };

  const loadMore = () => {
    if (hasMore && !isLoading) {
      loadEvents(page + 1);
    }
  };

  const handleJoinEvent = async (eventId: string) => {
    try {
      const response = await apiService.joinEvent(eventId);
      if (response.success) {
        setEvents((prev) =>
          prev.map((event) =>
            event._id === eventId
              ? { ...event, userStatus: "interested" }
              : event
          )
        );
        Alert.alert("Success", "You have joined the event!");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to join event");
    }
  };

  const handleLeaveEvent = async (eventId: string) => {
    try {
      const response = await apiService.leaveEvent(eventId);
      if (response.success) {
        setEvents((prev) =>
          prev.map((event) =>
            event._id === eventId ? { ...event, userStatus: undefined } : event
          )
        );
        Alert.alert("Success", "You have left the event");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to leave event");
    }
  };

  const renderEventCard = ({ item }: { item: Event }) => {
    const isJoined = (item as any).userStatus === "interested";
    const isFull = item.isFull;
    const isPast = item.isPast;
    const participantCount = item.currentParticipants || 0;

    const locationLabel =
      typeof (item as any).location === "string"
        ? (item as any).location
        : ((item as any).location?.name ?? "") +
          ", " +
          ((item as any).location?.address ?? "") +
          ", " +
          ((item as any).location?.city ?? "");
    const participantMsg =
      participantCount > 5
        ? `🔥 ${participantCount} peeps already in — Join the vibe!`
        : participantCount > 0
        ? `👀 ${participantCount} others going — don’t miss out!`
        : `Be the first to join this party! 🎉`;
    const joinButtonText = isFull ? "Oops, Full Up!" : "Count Me In! 🚀";
    return (
      <View style={styles.card}>
        <View style={[styles.row, styles.spaceBetween, styles.mb3]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
              {item.title}
            </Text>
            <View style={[styles.row, styles.alignCenter, styles.gap2]}>
              <View style={[styles.badge, styles.badgePrimary]}>
                <Text style={styles.badgePrimaryText}>{item.category}</Text>
              </View>
              {/* <View style={[styles.badge, styles.badgeSecondary]}>
                <Text style={styles.badgeSecondaryText}>
                  {item.type === "instant" ? "Instant Meetup" : "Scheduled"}
                </Text>
              </View> */}
            </View>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.mutedText}>
              {new Date(item.dateTime).toLocaleDateString()}
            </Text>
            <Text style={styles.mutedText}>
              {new Date(item.dateTime).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>

        <Text
          style={styles.cardDescription}
          numberOfLines={expanded ? undefined : 2}
        >
          {item.description.replace(/\\n/g, "\n")}
        </Text>

        {item.description.length > 80 && (
          <TouchableOpacity onPress={() => setExpanded(!expanded)}>
            <Text style={styles.readMore}>
              {expanded ? "Read less" : "Read more"}
            </Text>
          </TouchableOpacity>
        )}
        <View style={[styles.row, styles.spaceBetween, { marginTop: 15 }]}>
          <Text>{participantMsg}</Text>
        </View>

        <View
          style={[
            styles.row,
            styles.spaceBetween,
            styles.mb3,
            { marginTop: 15 },
          ]}
        >
          <View style={[styles.row, styles.alignCenter, styles.gap2]}>
            <View style={[styles.row, styles.alignCenter]}>
              <Ionicons
                name="location"
                size={16}
                color={theme.colors.textMuted}
              />
              <Text style={styles.detailText}>{locationLabel}</Text>
            </View>
            {/* <View style={[styles.row, styles.alignCenter]}>
              <Ionicons
                name="people"
                size={16}
                color={theme.colors.textMuted}
              />
              <Text style={styles.detailText}>
                {item.currentParticipants}/{item.maxParticipants}
              </Text>
            </View> */}
          </View>
          {/* <View style={[styles.row, styles.alignCenter]}>
            <Ionicons name="time" size={16} color={theme.colors.textMuted} />
            <Text style={styles.detailText}>
              {Math.round(item.duration / 60)}h
            </Text>
          </View> */}
        </View>
        {/* Creator Info */}
        {/* <View
          style={[
            styles.row,
            styles.alignCenter,
            styles.spaceBetween,
            styles.mb4,
          ]}
        >
          <View style={[styles.row, styles.alignCenter]}>
            <View style={styles.avatarSm}>
              <Text style={styles.avatarSmText}>
                {(item as any).creator?.name?.charAt(0) || "E"}
              </Text>
            </View>
            <View>
              <Text style={styles.creatorName}>
                {(item as any).creator?.name || "Organizer"}
              </Text>
            </View>
          </View>
        </View> */}
        {/* Action Buttons */}
        <View style={[styles.row, styles.gap2]}>
          {isPast ? (
            <View style={styles.btnPill}>
              <Text style={styles.btnPillText}>Event Finished</Text>
            </View>
          ) : (
            <>
              {isJoined ? (
                <>
                  {/* <TouchableOpacity
                    style={[styles.btn, styles.btnSecondary]}
                    onPress={() => handleLeaveEvent(item._id)}
                  >
                    <Text style={styles.btnSecondaryText}>Not Interested</Text>
                  </TouchableOpacity> */}

                  <TouchableOpacity
                    style={[styles.btn, styles.btnSecondary]}
                    onPress={async () => {
                      try {
                        // Get or create event chat
                        const response = await apiService.getEventChat(
                          item._id
                        );

                        if (response.success && response.data?.chat) {
                          // Navigate to event chat
                          router.push({
                            pathname: "/main/chat/conversation",
                            params: {
                              chatId: response.data.chat._id,
                              chatTitle: `Event: ${item.title}`,
                              participantName: `Event participants`,
                              isEventChat: "true",
                            },
                          });
                        }
                      } catch (error) {
                        console.error("Error accessing event chat:", error);
                        Alert.alert("Error", "Failed to access event chat");
                      }
                    }}
                  >
                    <Text style={styles.btnText}>Event Chat 💬</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.btn,
                    isFull ? styles.btnDisabled : styles.btnPrimary,
                  ]}
                  onPress={() => handleJoinEvent(item._id)}
                  disabled={isFull}
                >
                  <Text
                    style={[
                      styles.btnText,
                      isFull ? styles.btnDisabledText : styles.btnTextPrimary,
                    ]}
                  >
                    {joinButtonText}
                  </Text>
                </TouchableOpacity>
              )}

              {/* <TouchableOpacity
                style={[styles.btnPill]}
                onPress={() => {
                  // Navigate to event details (future)
                }}
              >
                <Text style={styles.btnPillText}>Details</Text>
              </TouchableOpacity> */}
            </>
          )}
        </View>
        {!isJoined && !isFull && !isPast && (
          <Text style={styles.chatNudgeText}>
            {`Join now to unlock the event chat! 💬`}
          </Text>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading events...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Events</Text>
        <TouchableOpacity
          style={styles.headerCta}
          onPress={() => {
            router.push("/main/create-event");
          }}
        >
          <Text style={styles.headerCtaText}>Add Event</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item._id}
        renderItem={renderEventCard}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.2}
        ListFooterComponent={
          hasMore && events.length > 0 ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
            </View>
          ) : null
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Ionicons
                name="calendar"
                size={48}
                color={theme.colors.textMuted}
              />
              <Text style={styles.emptyTitle}>No Events Found</Text>
              <Text style={styles.emptyText}>
                There are no events available at the moment. Check back later or
                create your own event!
              </Text>
            </View>
          ) : null
        }
      />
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
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    avatarSm: {
      width: 32,
      height: 32,
      backgroundColor: theme.colors.secondary,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      marginRight: theme.spacing.sm,
    },
    avatarSmText: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.white,
    },
    creatorName: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.highlight,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.colors.textPrimary,
    },
    readMore: {
      color: theme.colors.highlight,
      marginTop: 5,
    },
    headerCta: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
    },
    headerCtaText: {
      color: theme.colors.white,
      fontWeight: "600",
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    cardDescription: {
      color: theme.colors.textMuted,
    },
    row: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    alignCenter: {
      alignItems: "center",
    },
    chatNudgeText: {
      fontSize: 13,
      color: "#1E90FF", // bright blue for friendly CTA vibes
      marginTop: 6,
      fontWeight: "600",
      textAlign: "center",
    },
    spaceBetween: {
      justifyContent: "space-between",
    },
    gap2: {
      gap: theme.spacing.sm,
    },
    mb3: {
      marginBottom: theme.spacing.md,
    },
    mb4: {
      marginBottom: theme.spacing.lg,
    },
    mutedText: {
      color: theme.colors.textMuted,
      fontSize: 14,
    },
    detailText: {
      // marginLeft: 4,
      color: theme.colors.textSecondary,
      fontSize: 14,
    },
    badge: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderRadius: theme.borderRadius.sm,
    },
    badgePrimary: {
      backgroundColor: theme.colors.primary,
    },
    badgePrimaryText: {
      fontSize: 12,
      fontWeight: "500",
      color: theme.colors.white,
    },
    badgeSecondary: {
      backgroundColor: theme.colors.backgroundSecondary,
    },
    badgeSecondaryText: {
      fontSize: 12,
      fontWeight: "500",
      color: theme.colors.textMuted,
    },
    btn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: theme.borderRadius.md,
      alignItems: "center",
      justifyContent: "center",
    },
    btnPrimary: {
      backgroundColor: theme.colors.primary,
    },
    btnText: {
      textAlign: "center",
      fontWeight: "600",
    },
    btnTextPrimary: {
      color: theme.colors.white,
    },
    btnDisabled: {
      backgroundColor: theme.colors.cardBorder,
    },
    btnDisabledText: {
      color: theme.colors.textMuted,
    },
    btnSecondary: {
      backgroundColor: theme.colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.colors.textMuted,
    },
    btnSecondaryText: {
      color: theme.colors.textMuted,
      fontWeight: "600",
      textAlign: "center",
    },
    btnPill: {
      backgroundColor: theme.colors.backgroundSecondary,
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
    },
    btnPillText: {
      color: theme.colors.textMuted,
      fontWeight: "600",
      textAlign: "center",
    },
    btnPillPrimary: {
      backgroundColor: theme.colors.primary,
    },
    btnPillPrimaryText: {
      color: theme.colors.white,
      fontWeight: "600",
      textAlign: "center",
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
    footerLoader: {
      paddingVertical: theme.spacing.md,
      alignItems: "center",
    },
  });
