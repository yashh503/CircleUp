import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAuth } from './contexts/AuthContext';
import { theme } from './theme';

export default function Index() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    console.log(isLoading, user, "test")
    if (!isLoading) {
      if (user) {
        // User is authenticated, go to main app
        router.replace('/main' as any);
      } else {
        // User is not authenticated, go to auth flow
        router.replace('/auth' as any);
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.title}>WingBuddy</Text>
          <Text style={styles.subtitle}>Connect with amazing people through events</Text>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  centered: {
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: theme.colors.textSecondary,
    marginBottom: 32,
    textAlign: 'center',
  },
  loadingText: {
    color: theme.colors.textMuted,
    marginTop: 16,
  },
});
