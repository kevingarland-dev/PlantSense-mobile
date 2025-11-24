import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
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
  const [fakeProgress, setFakeProgress] = useState(0);
  const fakeProgressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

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
      if (fakeProgressInterval.current) {
        clearInterval(fakeProgressInterval.current);
      }
    };
  }, []);

  const startFakeProgress = () => {
    if (fakeProgressInterval.current) {
      clearInterval(fakeProgressInterval.current);
    }

    setFakeProgress(1);
    fakeProgressInterval.current = setInterval(() => {
      setFakeProgress((prev) => {
        if (prev >= 87) {
          return prev;
        }
        const nextValue = prev + Math.random() * 6 + 4;
        return Math.min(nextValue, 87);
      });
    }, 600);
  };

  const finishFakeProgress = () => {
    if (fakeProgressInterval.current) {
      clearInterval(fakeProgressInterval.current);
      fakeProgressInterval.current = null;
    }
    setFakeProgress(100);
    setTimeout(() => setFakeProgress(0), 600);
  };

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
      quality: 1,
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
      quality: 1,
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
    startFakeProgress();
    setDescription("Analyzing plant image...");
    setConfidenceLevels([]);

    try {
      const predictions = await predictPlantDisease(selectedImage);

      if (predictions && predictions.length > 0) {
        // Sort by confidence (highest first)
        const sortedPredictions = predictions.sort(
          (a, b) => b.confidence - a.confidence
        );

        setConfidenceLevels(sortedPredictions);

        // Update description with top prediction
        const topPrediction = sortedPredictions[0];
        if (topPrediction.confidence > 50) {
          setDescription(
            `The plant appears to be: ${topPrediction.disease} (${topPrediction.confidence}% confidence)`
          );
        } else {
          setDescription(
            `Analysis complete. Top prediction: ${topPrediction.disease} (${topPrediction.confidence}% confidence). Please verify with an expert.`
          );
        }
      } else {
        setDescription(
          "Analysis complete, but no clear predictions were found. Please try with a clearer image."
        );
      }
    } catch (error) {
      console.error("Analysis error:", error);
      Alert.alert(
        "Analysis Error",
        "Failed to analyze the image. Please try again with a different image."
      );
      setDescription("Error occurred during analysis. Please try again.");
      setConfidenceLevels([]);
    } finally {
      setIsAnalyzing(false);
      finishFakeProgress();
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
        </View>

        {isAnalyzing && fakeProgress > 0 && (
          <View style={styles.fakeProgressContainer}>
            <Text style={styles.fakeProgressText}>
              Processing image... {Math.min(Math.round(fakeProgress), 100)}%
            </Text>
            <View style={styles.fakeProgressBar}>
              <View
                style={[
                  styles.fakeProgressFill,
                  { width: `${Math.min(fakeProgress, 100)}%` },
                ]}
              />
            </View>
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
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No predictions yet</Text>
          )}
        </View>
      </View>

      {/* Floating Action Button - Microphone */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          // TODO: Implement voice input
          Alert.alert("Voice Input", "Voice input feature coming soon!");
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="mic" size={24} color="#FFFFFF" />
      </TouchableOpacity>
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
  fakeProgressContainer: {
    marginBottom: 16,
  },
  fakeProgressText: {
    fontSize: 13,
    color: "#4CAF50",
    marginBottom: 6,
  },
  fakeProgressBar: {
    height: 8,
    backgroundColor: "#E0E0E0",
    borderRadius: 4,
    overflow: "hidden",
  },
  fakeProgressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
  },
  confidenceContainer: {
    gap: 12,
  },
  confidenceItem: {
    marginBottom: 12,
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

