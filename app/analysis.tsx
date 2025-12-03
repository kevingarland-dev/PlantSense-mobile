import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { predictPlantDiseaseOnline } from "../utils/onlinePrediction";
import { disposeModel, loadModel, predictPlantDisease } from "../utils/plantDiseaseModel";

export default function AnalysisScreen() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [description, setDescription] = useState(
    "Upload a plant image to see predictions."
  );
  const [confidenceLevels, setConfidenceLevels] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [modelStatus, setModelStatus] = useState("Model loading...");
  const [mode, setMode] = useState<"offline" | "online">("offline");
  const [topDiseaseName, setTopDiseaseName] = useState<string | null>(null);

  // Load model on component mount
  useEffect(() => {
    loadModel()
      .then(() => {
        setIsModelReady(true);
        setModelStatus("Model loaded successfully.");
      })
      .catch((error) => {
        console.error("Failed to load model:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        
        if (errorMessage.includes("native module is not available")) {
          Alert.alert(
            "Development Build Required",
            "This app requires a development build with native modules.\n\n" +
            "To build without Android SDK:\n" +
            "1. Install EAS CLI: npm install -g eas-cli\n" +
            "2. Login: eas login\n" +
            "3. Build: eas build --platform android --profile development\n\n" +
            "Then install the APK on your device.",
            [{ text: "OK" }]
          );
        } else {
          Alert.alert(
            "Model Error",
            "Failed to load the plant disease detection model. Please restart the app."
          );
        }
        setModelStatus("Model failed to load. Please restart the app.");
      });

    // Cleanup on unmount
    return () => {
      disposeModel();
    };
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please grant camera roll permissions to upload images."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please grant camera permissions to take photos."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const analyzePlant = async () => {
    if (!selectedImage) {
      Alert.alert("No Image", "Please upload or take a photo first.");
      return;
    }

    if (!isModelReady) {
      Alert.alert(
        "Model not ready",
        "The model is still loading. Please wait a moment and try again."
      );
      return;
    }

    setIsAnalyzing(true);
    setDescription("Analyzing plant image...");
    setTopDiseaseName(null);
    setConfidenceLevels([]);

    try {
      const predictions =
        mode === "online"
          ? await predictPlantDiseaseOnline(selectedImage)
          : await predictPlantDisease(selectedImage);

      if (predictions && predictions.length > 0) {
        // Sort by confidence (highest first)
        const sortedPredictions = predictions
          .map((prediction) => ({
            ...prediction,
            isLowConfidence: prediction.confidence < 70,
          }))
          .sort((a, b) => b.confidence - a.confidence);

        setConfidenceLevels(sortedPredictions);

        // Update description with top prediction
        const topPrediction = sortedPredictions[0];
        setTopDiseaseName(topPrediction.disease);
        if (mode === "online") {
          setDescription(
            `Online analysis complete. ${
              topPrediction.confidence >= 70
                ? `Likely: ${topPrediction.disease} (${topPrediction.confidence}%)`
                : `Possible match: ${topPrediction.disease} (${topPrediction.confidence}%). Confidence is low, please confirm with an expert.`
            }`
          );
        } else if (topPrediction.confidence >= 70) {
          setDescription(
            `The plant appears to be: ${topPrediction.disease} (${topPrediction.confidence}% confidence).`
          );
        } else {
          setDescription(
            `The top match is ${topPrediction.disease}, but confidence is only ${topPrediction.confidence}%. Please treat this as uncertain and consult an agronomist or local extension officer for confirmation.`
          );
        }
      } else {
        setDescription(
          mode === "online"
            ? "Online service returned no clear predictions. Try another image or switch to offline mode."
            : "Analysis complete, but no clear predictions were found. Please try with a clearer image."
        );
      }
    } catch (error) {
      console.error("Analysis error:", error);
      Alert.alert(
        "Analysis Error",
        mode === "online"
          ? "The online service could not analyze the image. Please check your internet connection or try offline mode."
          : "Failed to analyze the image. Please try again with a different photo."
      );
      setDescription("Error occurred during analysis. Please try again.");
      setConfidenceLevels([]);
      setTopDiseaseName(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Card - Image Input Section */}
      <View style={styles.card}>
        <Text style={styles.title}>PlantSense.AI</Text>

        {/* Image Placeholder/Display */}
        <View style={styles.imageContainer}>
          {selectedImage ? (
            <Image source={{ uri: selectedImage }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderText}>Add Image</Text>
            </View>
          )}
        </View>

        {/* Model Status */}
        <Text style={styles.modelStatusText}>{modelStatus}</Text>

        {/* Mode Toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === "offline" && styles.modeButtonActive,
            ]}
            onPress={() => setMode("offline")}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.modeButtonText,
                mode === "offline" && styles.modeButtonTextActive,
              ]}
            >
              Offline (Device)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === "online" && styles.modeButtonActive,
            ]}
            onPress={() => setMode("online")}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.modeButtonText,
                mode === "online" && styles.modeButtonTextActive,
              ]}
            >
              Online (API)
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.modeHint}>
          {mode === "offline"
            ? "Runs entirely on your device (slower, but works offline)."
            : "Uploads the image to a prediction API (requires internet, faster)."}
        </Text>

        {/* Upload and Take Photo Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={pickImage}
            activeOpacity={0.7}
          >
            <Ionicons name="folder" size={20} color="#4CAF50" />
            <Text style={styles.secondaryButtonText}>Upload Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={takePhoto}
            activeOpacity={0.7}
          >
            <Ionicons name="camera" size={20} color="#666666" />
            <Text style={styles.secondaryButtonText}>Take Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Analyse Plant Button */}
        <TouchableOpacity
          style={[styles.primaryButton, (!isModelReady || isAnalyzing) && styles.primaryButtonDisabled]}
          onPress={analyzePlant}
          activeOpacity={0.8}
          disabled={!isModelReady || isAnalyzing}
        >
          {isAnalyzing ? (
            <View style={styles.buttonLoading}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Analyzing...</Text>
            </View>
          ) : (
            <Text style={styles.primaryButtonText}>Analyse Plant</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Bottom Card - Results Section */}
      <View style={styles.card}>
        {/* Description Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>{description}</Text>
          {topDiseaseName && (
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() =>
                router.push({
                  pathname: "/disease-detail" as any,
                  params: { disease: topDiseaseName },
                })
              }
            >
              <Text style={styles.linkButtonText}>View detailed disease description  for  {topDiseaseName}</Text>
            </TouchableOpacity>
          )}
        </View>

        {isAnalyzing && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color="#4CAF50" />
            <Text style={styles.loaderText}>Processing image...</Text>
          </View>
        )}

        {/* Confidence Levels Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Confidence Levels</Text>
          {confidenceLevels.length > 0 ? (
            <View style={styles.confidenceContainer}>
              {confidenceLevels.map((item, index) => (
                <View key={index} style={styles.confidenceItem}>
                  <Text style={styles.confidenceDisease}>{item.disease}</Text>
                  <View style={styles.confidenceBarContainer}>
                    <View
                      style={[
                        styles.confidenceBar,
                        { width: `${item.confidence}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.confidencePercent}>
                    {item.confidence}%
                  </Text>
                  {index === 0 && item.confidence < 70 && (
                    <Text style={styles.confidenceUncertain}>
                      Confidence below 70%. PlantSense is not confident in the prediction. Refer to an expert for confirmation or upload a clearer image.
                    </Text>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No predictions yet</Text>
          )}
        </View>
      </View>

      
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E8F5E9",
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16, 
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4CAF50",
    marginBottom: 20,
    textAlign: "center",
  },
  imageContainer: {
    width: "100%",
    height: 250,
    marginBottom: 16,
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    borderStyle: "dashed",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#9E9E9E",
    fontSize: 16,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
    resizeMode: "cover",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#4CAF50",
    gap: 8,
  },
  secondaryButtonText: {
    color: "#4CAF50",
    fontSize: 14,
    fontWeight: "600",
  },
  modelStatusText: {
    textAlign: "center",
    color: "#4CAF50",
    fontSize: 12,
    marginBottom: 12,
  },
  modeToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },
  modeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#C8E6C9",
    borderRadius: 10,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
  },
  modeButtonActive: {
    backgroundColor: "#C8E6C9",
    borderColor: "#4CAF50",
  },
  modeButtonText: {
    textAlign: "center",
    color: "#4CAF50",
    fontWeight: "600",
    fontSize: 13,
  },
  modeButtonTextActive: {
    color: "#1B5E20",
  },
  modeHint: {
    fontSize: 12,
    color: "#6B6B6B",
    marginBottom: 12,
    textAlign: "center",
  },
  primaryButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonDisabled: {
    backgroundColor: "#A5D6A7",
    opacity: 0.7,
  },
  buttonLoading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: "#666666",
    lineHeight: 20,
  },
  linkButton: {
    marginTop: 12,
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#E8F5E9",
  },
  linkButtonText: {
    color: "#2E7D32",
    fontWeight: "600",
  },
  loaderContainer: {
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  loaderText: {
    fontSize: 13,
    color: "#4CAF50",
  },
  confidenceContainer: {
    gap: 12,
  },
  confidenceItem: {
    marginBottom: 12,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },
  confidenceDisease: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333333",
    marginBottom: 6,
  },
  confidenceBarContainer: {
    height: 8,
    backgroundColor: "#E0E0E0",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  confidenceBar: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 4,
  },
  confidencePercent: {
    fontSize: 12,
    color: "#666666",
  },
  confidenceUncertain: {
    fontSize: 12,
    color: "#FF7043",
    marginTop: 2,
  },
  emptyText: {
    fontSize: 14,
    color: "#9E9E9E",
    fontStyle: "italic",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
});

