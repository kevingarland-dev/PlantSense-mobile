import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <Ionicons name="leaf" size={50} color="#4CAF50" />
          <Text style={styles.logoText}>PlantSense.AI</Text>
        </View>
      </View>

      {/* Main Heading */}
      <Text style={styles.heading}>Welcome to PlantSense.AI</Text>

      {/* Tagline */}
      <Text style={styles.tagline}>
        Detect plant diseases instantly and get insights powered by AI.
      </Text>

      {/* CTA Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/analysis" as any)}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Go to Disease Detection</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FDF5",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logoContainer: {
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
    backgroundColor: "#1A1A1A",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 16,
    textAlign: "center",
  },
  tagline: {
    fontSize: 16,
    color: "#666666",
    textAlign: "center",
    marginBottom: 48,
    paddingHorizontal: 40,
    lineHeight: 24,
  },
  button: {
    backgroundColor: "#E0E0E0",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: "#333333",
    fontSize: 16,
    fontWeight: "bold",
  },
});
