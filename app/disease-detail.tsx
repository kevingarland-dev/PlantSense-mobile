import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import diseaseData from "../plant_disease_database.json";

export default function DiseaseDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const normalizedName =
    typeof params.disease === "string" ? params.disease.trim() : "";

  const entry = diseaseData.find(
    (item) => item.Disease.toLowerCase() === normalizedName.toLowerCase()
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.title}>
          {entry ? entry.Disease : "Disease details unavailable"}
        </Text>
        <Text style={styles.body}>
          {entry
            ? entry.response
            : "We could not find a detailed description for this prediction. Please try analyzing another image or consult with a local agronomist."}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#E8F5E9",
  },
  backButton: {
    marginBottom: 16,
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#C8E6C9",
  },
  backButtonText: {
    color: "#2E7D32",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 12,
  },
  body: {
    fontSize: 15,
    color: "#424242",
    lineHeight: 22,
  },
});
