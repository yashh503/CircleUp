import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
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
import { UserMatch } from "../types";

export default function Matches() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useRouter();
  const [matches, setMatches] = useState<UserMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMatches = async () => {
    try {
      const response = await apiService.getMatches();

      if (response?.success && response?.data) {
        setMatches(response.data.matches);
      }
    } catch (error) {
      console.error("Error loading matches:", error);
      Alert.alert("Error", "Failed to load matches");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadMatches();
  };

  const renderMatchCard = ({ item }: { item: UserMatch }) => {
    console.log(item.sharedEvents);
    return (
      <View style={styles.card}>
        {/* User Header */}
        <View style={[styles.row, styles.spaceBetween, styles.mb3]}>
          <View style={[styles.row, styles.alignCenter, { flex: 1 }]}>
            <View style={styles.avatarLg}>
              <Text style={styles.avatarLgText}>{item.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.mutedSmall}>
                {item.age} years old • {item.city}
              </Text>
              <View style={[styles.row, styles.alignCenter, styles.mt2]}>
                <View style={[styles.badge, styles.badgePrimary, styles.mr2]}>
                  <Text style={styles.badgePrimaryText}>
                    Vibe Match: {item.matchScore}
                  </Text>
                </View>
                <View style={[styles.badge, styles.badgeSuccess]}>
                  <Text style={styles.badgeSuccessText}>
                    🛡️ Trust Level: {item.trustScore}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Bio */}
        <Text style={styles.cardBody} numberOfLines={3}>
          {item.bio}
        </Text>
        {/* Shared Events */}
        {item.sharedEvents && item.sharedEvents.length > 0 && (
          <View style={styles.mb3}>
            <Text style={[styles.sectionTitle, { marginBottom: 1 }]}>
              Future Spots You'll Both Be At 🚀
            </Text>
            <Text
              style={[
                styles.headerSubtitle,
                { marginBottom: 10, fontSize: 11, marginTop: 0 },
              ]}
            >
              You and {item.name} are interested in these
            </Text>
            {item.sharedEvents.slice(0, 3).map((event: any, index: number) => (
              <View
                key={index}
                style={[styles.row, styles.alignCenter, { marginBottom: 2 }]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={16}
                  color="#eb2563"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.chipSecondaryText}>
                  {event.title} • {event.city} •{" "}
                  {new Date(event.dateTime).toLocaleDateString()}
                </Text>
              </View>
            ))}
            {item.sharedEvents.length > 3 && (
              <Text style={styles.mutedSmall}>
                +{item.sharedEvents.length - 3} more events in common
              </Text>
            )}
          </View>
        )}

        {/* Interests */}
        <View style={styles.mb3}>
          <Text style={styles.sectionTitle}>Interests</Text>
          <View style={[styles.row, styles.wrap, styles.gap2]}>
            {item.interests.slice(0, 2).map((interest, index) => (
              <View key={index} style={[styles.chip, styles.chipSecondary]}>
                <Text
                  style={{ fontSize: 12, fontWeight: "500", color: "#334155" }}
                >
                  {interest}
                </Text>
              </View>
            ))}
            {item.interests.length > 2 && (
              <View style={[styles.chip, styles.chipSecondary]}>
                <Text style={{ fontSize: 12, fontWeight: "500", color: "#334155" }}>
                  +{item.interests.length - 2} more
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Badges */}
        {item.badges.length > 0 && (
          <View style={styles.mb4}>
            <Text style={styles.sectionTitle}>Badges</Text>
            <View style={[styles.row, styles.wrap, styles.gap2]}>
              {item.badges.map((badge, index) => (
                <View key={index} style={[styles.chip, styles.chipWarning]}>
                  <Text style={styles.chipWarningText}>{badge}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Verification Status */}
        <View style={[styles.row, styles.spaceBetween, styles.mb4]}>
          <View style={[styles.row, styles.alignCenter]}>
            <Ionicons
              name={item.phoneVerified ? "checkmark-circle" : "ellipse-outline"}
              size={16}
              color={item.phoneVerified ? "#22c55e" : "#94a3b8"}
            />
            <Text style={styles.statusSmall}>Phone Verified</Text>
          </View>
          <View style={[styles.row, styles.alignCenter]}>
            <Ionicons
              name={item.idVerified ? "checkmark-circle" : "ellipse-outline"}
              size={16}
              color={item.idVerified ? "#22c55e" : "#94a3b8"}
            />
            <Text style={styles.statusSmall}>ID Verified</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={[styles.row, styles.gap3]}>
          <TouchableOpacity
            style={[styles.btn, styles.btnPrimary]}
            onPress={() => {
              Alert.alert(
                "Coming Soon",
                "This feature will be available soon!"
              );
            }}
          >
            <Text style={styles.btnPrimaryText}>View Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnPill}
            onPress={async () => {
              try {
                // Create or get existing chat with this match
                const response = await apiService.createChat({
                  participants: [item._id],
                  title: `Chat with ${item.name}`
                });

                if (response.success && response.data) {
                  // Navigate to chat conversation
                  router.push({
                    pathname: '/main/chat/conversation',
                    params: {
                      chatId: response.data.chat._id,
                      chatTitle: `Chat with ${item.name}`,
                      participantName: item.name
                    }
                  });
                }
              } catch (error) {
                console.error('Error creating chat:', error);
                Alert.alert('Error', 'Failed to start chat');
              }
            }}
          >
            <Text style={styles.btnPillText}>Chat</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.empty}>
      <Ionicons name="people-outline" size={64} color="#94a3b8" />
      <Text style={styles.emptyTitle}>No Matches Found</Text>
      <Text style={styles.emptyText}>
        We couldn't find any potential matches for you right now. Try updating
        your interests or check back later!
      </Text>
    </View>
  );

  if (isLoading && matches.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#eb2563" />
        <Text style={styles.loadingText}>Finding matches...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Potential Matches</Text>
        <Text style={styles.headerSubtitle}>
          Discover people with similar interests
        </Text>
      </View>

      {/* Matches List */}
      <FlatList
        data={matches}
        renderItem={renderMatchCard}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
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
    marginTop: 4,
    color: theme.colors.textMuted,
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
  wrap: {
    flexWrap: "wrap",
  },
  gap2: {
    columnGap: 8,
    rowGap: 8,
  },
  gap3: {
    columnGap: 12,
  },
  mb3: {
    marginBottom: theme.spacing.md,
  },
  mb4: {
    marginBottom: 16,
  },
  mt2: {
    marginTop: theme.spacing.sm,
  },
  avatarLg: {
    width: 60,
    height: 60,
    backgroundColor: theme.colors.primary,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginRight: theme.spacing.md,
  },
  avatarLgText: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.white,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  mutedSmall: {
    color: theme.colors.textMuted,
    fontSize: 14,
    marginBottom: theme.spacing.sm,
  },
  cardBody: {
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipSecondary: {
    backgroundColor: "#e2e8f0",
  },
  chipSecondaryText: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.colors.textPrimary,
  },
  chipWarning: {
    backgroundColor: "#fef3c7",
  },
  chipWarningText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#b45309",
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
  badgeSuccess: {
    backgroundColor: theme.colors.highlight,
  },
  badgeSuccessText: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.colors.white,
  },
  mr2: {
    marginRight: theme.spacing.sm,
  },
  statusSmall: {
    fontSize: 12,
    color: theme.colors.textPrimary,
    marginLeft: 4,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimary: {
    backgroundColor: theme.colors.primary,
  },
  btnPrimaryText: {
    color: "#ffffff",
    fontWeight: "600",
    textAlign: "center",
  },
  btnPill: {
    backgroundColor: "#e2e8f0",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  btnPillText: {
    color: "#334155 ",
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
});
