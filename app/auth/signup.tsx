import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { theme } from "../theme";
import { INTERESTS } from "../types";

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    age: "",
    city: "",
    bio: "",
    photoUrl: "",
  });
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const router = useRouter();

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert("Error", "Please enter your name");
      return false;
    }
    if (!formData.email.trim()) {
      Alert.alert("Error", "Please enter your email");
      return false;
    }
    if (!formData.phone.trim()) {
      Alert.alert("Error", "Please enter your phone number");
      return false;
    }
    if (!formData.password) {
      Alert.alert("Error", "Please enter a password");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return false;
    }
    if (formData.password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return false;
    }
    if (!formData.age || parseInt(formData.age) < 18) {
      Alert.alert("Error", "You must be at least 18 years old");
      return false;
    }
    if (!formData.city.trim()) {
      Alert.alert("Error", "Please enter your city");
      return false;
    }
    if (!formData.bio.trim() || formData.bio.trim().length < 10) {
      Alert.alert("Error", "Bio must be at least 10 characters");
      return false;
    }
    if (selectedInterests.length === 0) {
      Alert.alert("Error", "Please select at least one interest");
      return false;
    }
    if (selectedInterests.length > 10) {
      Alert.alert("Error", "You can select up to 10 interests");
      return false;
    }
    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        age: parseInt(formData.age),
        city: formData.city.trim(),
        interests: selectedInterests,
        bio: formData.bio.trim(),
        photoUrl: formData.photoUrl.trim() || undefined,
      });
      // Navigation will be handled by the auth context
    } catch (error) {
      Alert.alert(
        "Signup Failed",
        error instanceof Error ? error.message : "An error occurred"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const goToLogin = () => {
    router.push("/auth/login" as any);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Join WingBuddy</Text>
          <Text style={styles.headerSubtitle}>
            Create your account and start connecting
          </Text>
        </View>

        {/* Signup Form */}
        <View style={styles.form}>
          {/* Name Input */}
          <View>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Enter your full name"
              value={formData.name}
              onChangeText={(value) => updateFormData("name", value)}
              autoCapitalize="words"
            />
          </View>

          {/* Email Input */}
          <View>
            <Text style={styles.label}>Email</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Enter your email"
              value={formData.email}
              onChangeText={(value) => updateFormData("email", value)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Phone Input */}
          <View>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Enter your phone number"
              value={formData.phone}
              onChangeText={(value) => updateFormData("phone", value)}
              keyboardType="phone-pad"
            />
          </View>

          {/* Password Input */}
          <View>
            <Text style={styles.label}>Password</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Enter your password"
              value={formData.password}
              onChangeText={(value) => updateFormData("password", value)}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          {/* Confirm Password Input */}
          <View>
            <Text style={styles.label}>Confirm Password</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChangeText={(value) => updateFormData("confirmPassword", value)}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          {/* Age Input */}
          <View>
            <Text style={styles.label}>Age</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Enter your age"
              value={formData.age}
              onChangeText={(value) => updateFormData("age", value)}
              keyboardType="numeric"
            />
          </View>

          {/* City Input */}
          <View>
            <Text style={styles.label}>City</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Enter your city"
              value={formData.city}
              onChangeText={(value) => updateFormData("city", value)}
              autoCapitalize="words"
            />
          </View>

          {/* Bio Input */}
          <View>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Tell us about yourself (min 10 characters)"
              placeholderTextColor={theme.colors.textPrimary}
              value={formData.bio}
              onChangeText={(value) => updateFormData("bio", value)}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Photo URL Input */}
          <View>
            <Text style={styles.label}>Photo URL (Optional)</Text>
            <TextInput
              placeholderTextColor={theme.colors.textPrimary}
              style={styles.input}
              placeholder="Enter image URL"
              value={formData.photoUrl}
              onChangeText={(value) => updateFormData("photoUrl", value)}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Interests Selection */}
          <View style={styles.interestsContainer}>
            <Text style={styles.label}>Interests (Select 1-10)</Text>
            <View style={styles.interestsGrid}>
              {INTERESTS.map((interest) => (
                <TouchableOpacity
                  key={interest}
                  style={[
                    styles.interestChip,
                    selectedInterests.includes(interest)
                      ? styles.interestChipSelected
                      : null,
                  ]}
                  onPress={() => toggleInterest(interest)}
                >
                  <Text
                    style={[
                      styles.interestChipText,
                      selectedInterests.includes(interest)
                        ? styles.interestChipTextSelected
                        : null,
                    ]}
                  >
                    {interest}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.selectedText}>
              Selected: {selectedInterests.length}/10
            </Text>
          </View>

          {/* Signup Button */}
          <TouchableOpacity
            style={[
              styles.primaryButton,
              isLoading && styles.primaryButtonDisabled,
            ]}
            onPress={handleSignup}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.primaryButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>
              Already have an account?{" "}
              <Text style={styles.loginLink} onPress={goToLogin}>
                Sign in
              </Text>
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By creating an account, you agree to our Terms of Service and
            Privacy Policy
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  screenContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: theme.colors.textPrimary,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.textMuted,
    textAlign: "center",
  },
  form: {
    gap: 20,
  },
  row: {
    flexDirection: "row",
    gap: 16,
  },
  col: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.textPrimary,
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  interestsContainer: {
    marginTop: 8,
  },
  interestsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  interestChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
  },
  interestChipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  interestChipText: {
    fontSize: 14,
    color: theme.colors.textMuted,
  },
  interestChipTextSelected: {
    color: theme.colors.textPrimary,
  },
  selectedText: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  primaryButtonDisabled: {
    backgroundColor: theme.colors.cardBorder,
  },
  primaryButtonText: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
  loginText: {
    color: theme.colors.textMuted,
    fontSize: 16,
  },
  loginLink: {
    color: theme.colors.highlight,
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    marginTop: 24,
    alignItems: "center",
  },
  footerText: {
    color: "#64748b",
    fontSize: 12,
    textAlign: "center",
  },
});
