// Grocery Theme Configuration (from Figma design)
export const groceryTheme = {
  name: "Grocery Fresh",
  colors: {
    primary: "#61B482",      // Green from Figma
    secondary: "#FF9800",    // Orange
    accent: "#FFEB3B",       // Yellow
    dark: "#253F4E",         // Dark blue
    background: "#FFFFFF",
    lightBg: "#F1F8E9",
    text: {
      primary: "#212121",
      secondary: "#424242",
      muted: "#757575",
    },
    success: "#4CAF50",
    warning: "#FF9800",
    error: "#F44336",
  },
  fonts: {
    heading: '"Albert Sans", "Inter", sans-serif',
    body: '"Albert Sans", "Inter", sans-serif',
  },
};

export type ThemeConfig = typeof groceryTheme;
