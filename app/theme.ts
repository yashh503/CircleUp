export interface Theme {
  colors: {
    background: string;
    backgroundSecondary: string;
    card: string;
    cardBorder: string;
    primary: string;
    secondary: string;
    highlight: string;
    textPrimary: string;
    textMuted: string;
    textSecondary: string;
    success: string;
    warning: string;
    error: string;
    white: string;
    transparent: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  typography: {
    h1: { fontSize: number; fontWeight: 'bold' | '600'; color: string };
    h2: { fontSize: number; fontWeight: 'bold' | '600'; color: string };
    body: { fontSize: number; color: string };
    bodySmall: { fontSize: number; color: string };
    caption: { fontSize: number; color: string };
  };
  shadows: {
    card: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
  };
}

export const lightTheme: Theme = {
  colors: {
    background: "#F8FAFC",
    backgroundSecondary: "#E2E8F0",
    card: "#FFFFFF",
    cardBorder: "#CBD5E1",
    primary: "#EF4444",
    secondary: "#3B82F6",
    highlight: "#F97316",
    textPrimary: "#1E293B",
    textMuted: "#64748B",
    textSecondary: "#475569",
    success: "#16A34A",
    warning: "#F59E0B",
    error: "#DC2626",
    white: "#FFFFFF",
    transparent: "transparent",
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 },
  borderRadius: { sm: 8, md: 12, lg: 16, xl: 20 },
  typography: {
    h1: { fontSize: 24, fontWeight: 'bold', color: "#F8FAFC" },
    h2: { fontSize: 20, fontWeight: '600', color: "#F8FAFC" },
    body: { fontSize: 16, color: "#F8FAFC" },
    bodySmall: { fontSize: 14, color: "#94A3B8" },
    caption: { fontSize: 12, color: "#94A3B8" },
  },
  shadows: {
    card: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
  },
};

export const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    ...lightTheme.colors,
    background: "#0F172A",
    backgroundSecondary: "#1E293B",
    card: "#1E293B",
    cardBorder: "#334155",
    primary: "#3B82F6",
    secondary: "#A855F7",
    highlight: "#22D3EE",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    textSecondary: "#CBD5E1",
    success: "#10B981",
  },
};

// Back-compat default export used across screens today (defaults to light)
export const theme = lightTheme;
