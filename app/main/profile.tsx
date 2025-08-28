import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';

export default function Profile() {
  
  const { user, logout, updateUser } = useAuth();
  const { theme, isDark, toggleMode } = useThemeContext();
  const [isLoading, setIsLoading] = useState(false);
  const styles = useMemo(() => createStyles(theme), [theme]);
  if (!user) {
    return (
      <View style={styles.centeredEmpty}>
        <Text style={styles.mutedText}>User not found</Text>
      </View>
    );
  }

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          }
        }
      ]
    );
  };

  const handleVerifyPhone = () => {
    Alert.alert('Phone Verification', 'Phone verification feature will be available soon!');
  };

  const handleVerifyId = () => {
    Alert.alert('ID Verification', 'ID verification feature will be available soon!');
  };

  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Profile editing will be available soon!');
  };

  const handleViewFeedback = () => {
    Alert.alert('Feedback', 'Feedback view will be available soon!');
  };

  const handleSettings = () => {
    Alert.alert('Settings', 'Settings will be available soon!');
  };

  const handleHelp = () => {
    Alert.alert('Help', 'Help and support will be available soon!');
  };

  return (
    <ScrollView style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.card }] }>
        <View style={styles.headerCenter}>
          {/* Profile Picture */}
          <View style={[styles.avatarXl, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.avatarXlText}>{user.name.charAt(0)}</Text>
          </View>

          {/* Name and Basic Info */}
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userSub}>{user.age} years old • {user.city}</Text>
          
          {/* Trust Score */}
          <View style={[styles.row, styles.alignCenter, styles.mt2]}>
            <Ionicons name="shield-checkmark" size={16} color={theme.colors.success} />
            <Text style={styles.trustText}>Trust Score: {user.trustScore}</Text>
          </View>
        </View>

        {/* Edit Profile Button */}
        <TouchableOpacity
          style={styles.editBtn}
          onPress={handleEditProfile}
        >
          <Text style={styles.editBtnText}>Edit Profile</Text>
        </TouchableOpacity>
        
        {/* Theme Toggle */}
        <TouchableOpacity onPress={toggleMode} style={[styles.editBtn, { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.cardBorder }] }>
          <Text style={[styles.editBtnText, { color: theme.colors.textPrimary }]}>
            {isDark ? 'Switch to Light' : 'Switch to Dark'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Verification Status */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Verification Status</Text>
        
        <View style={styles.vList}>
          <TouchableOpacity
            style={styles.vItem}
            onPress={handleVerifyPhone}
          >
            <View style={[styles.row, styles.alignCenter]}>
              <Ionicons 
                name={user.phoneVerified ? "checkmark-circle" : "ellipse-outline"} 
                size={20} 
                color={user.phoneVerified ? "#22c55e" : "#94a3b8"} 
              />
              <Text style={styles.vItemTitle}>Phone Verification</Text>
            </View>
            <Text style={[styles.vItemStatus, user.phoneVerified ? styles.vItemStatusOk : styles.vItemStatusMuted]}>
              {user.phoneVerified ? 'Verified' : 'Not Verified'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.vItem}
            onPress={handleVerifyId}
          >
            <View style={[styles.row, styles.alignCenter]}>
              <Ionicons 
                name={user.idVerified ? "checkmark-circle" : "ellipse-outline"} 
                size={20} 
                color={user.idVerified ? "#22c55e" : "#94a3b8"} 
              />
              <Text style={styles.vItemTitle}>ID Verification</Text>
            </View>
            <Text style={[styles.vItemStatus, user.idVerified ? styles.vItemStatusOk : styles.vItemStatusMuted]}>
              {user.idVerified ? 'Verified' : 'Not Verified'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Badges */}
      {user.badges.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Badges</Text>
          <View style={[styles.row, styles.wrap, styles.gap2]}>
            {user.badges.map((badge, index) => (
              <View key={index} style={[styles.chip, styles.chipWarning]}>
                <Text style={styles.chipWarningText}>{badge}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Interests */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Interests</Text>
        <View style={[styles.row, styles.wrap, styles.gap2, {paddingBottom: 15, paddingHorizontal: 15}]}>
          {user.interests.map((interest, index) => (
            <View key={index} style={[styles.chip, styles.chipPrimary]}>
              <Text style={styles.chipPrimaryText}>{interest}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bio */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>About Me</Text>
        <Text style={styles.bioText}>{user.bio}</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        
        <View style={styles.vList}>
          <TouchableOpacity
            style={styles.vItem}
            onPress={handleViewFeedback}
          >
            <View style={[styles.row, styles.alignCenter]}>
              <Ionicons name="star" size={20} color={theme.colors.textPrimary} />
              <Text style={styles.vItemTitle}>View Feedback</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textPrimary}/>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.vItem}
            onPress={handleSettings}
          >
            <View style={[styles.row, styles.alignCenter]}>
              <Ionicons name="settings" size={20} color={theme.colors.textPrimary}/>
              <Text style={styles.vItemTitle}>Settings</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textPrimary}/>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.vItem}
            onPress={handleHelp}
          >
            <View style={[styles.row, styles.alignCenter]}>
              <Ionicons name="help-circle" size={20} color={theme.colors.textPrimary} />
              <Text style={styles.vItemTitle}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Logout Button */}
      <View style={styles.logoutWrap}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centeredEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  mutedText: {
    color: theme.colors.textMuted,
    fontSize: 16,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.cardBorder,
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alignCenter: {
    alignItems: 'center',
  },
  mt2: {
    marginTop: theme.spacing.sm,
  },
  avatarXl: {
    width: 80,
    height: 80,
    backgroundColor: theme.colors.primary,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  avatarXlText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.white,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  userSub: {
    fontSize: 16,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.sm,
  },
  trustText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginLeft: 6,
  },
  editBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  editBtnText: {
    color: theme.colors.white,
    fontWeight: '600',
  },
  card: {
    backgroundColor: theme.colors.card,
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    overflow: 'hidden',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 12,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.cardBorder,
  },
  vList: {
    gap: 12,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
  },
  vItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.cardBorder,
  },
  vItemTitle: {
    marginLeft: theme.spacing.md,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  vItemStatus: {
    fontSize: 14,
  },
  vItemStatusOk: {
    color: '#16a34a',
  },
  vItemStatusMuted: {
    color: theme.colors.textMuted,
  },
  wrap: {
    flexWrap: 'wrap',
  },
  gap2: {
    columnGap: 8,
    rowGap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipWarning: {
    backgroundColor: '#fef3c7',
  },
  chipWarningText: {
    color: '#b45309',
    fontWeight: '500',
  },
  chipPrimary: {
    backgroundColor: theme.colors.primary,
  },
  chipPrimaryText: {
    color: theme.colors.white,
    fontWeight: '500',
  },
  bioText: {
    color: theme.colors.textPrimary,
    lineHeight: 22,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
  },
  logoutWrap: {
    // marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  logoutBtn: {
    backgroundColor: theme.colors.error,
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  logoutBtnText: {
    color: theme.colors.white,
    fontWeight: '600',
    fontSize: 16,
  },
  logoutText: {
    color: theme.colors.white,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 18,
  },
}); 