import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-react-native';
import { decodeJpeg } from '@tensorflow/tfjs-react-native';
import { Asset } from 'expo-asset';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { CLASS_NAMES } from './classes';

let model: tf.LayersModel | null = null;
let isModelLoading = false;

// Model input size (from model.json - the model expects 256x256)
const INPUT_SIZE = 256;

export interface Prediction {
  disease: string;
  confidence: number;
}

/**
 * Initialize TensorFlow.js for React Native
 */
async function initTensorFlow(): Promise<void> {
  await tf.ready();
  // Try WebGL for better performance, fallback to CPU
  try {
    await tf.setBackend('rn-webgl');
    console.log('Using WebGL backend for faster inference');
  } catch (error) {
    console.warn('WebGL not available, falling back to CPU:', error);
    await tf.setBackend('cpu');
  }
}

/**
 * Preprocess image for model input
 * For React Native, we use a workaround with Image component
 */
async function preprocessImage(imageUri: string): Promise<tf.Tensor3D> {
  try {
    // Resize image to model input size (256x256)
    const manipulatedImage = await manipulateAsync(
      imageUri,
      [{ resize: { width: INPUT_SIZE, height: INPUT_SIZE } }],
      { compress: 0.7, format: SaveFormat.JPEG }
    );

    // Read the manipulated image as binary data
    const response = await fetch(manipulatedImage.uri);
    const buffer = await response.arrayBuffer();
    const raw = new Uint8Array(buffer);

    // Decode JPEG bytes into a tensor (values 0-255)
    const imageTensor = decodeJpeg(raw, 3);

    // Normalize to 0-1 range (model originally used Rescaling layer)
    const normalized = imageTensor.toFloat().div(tf.scalar(255));
    imageTensor.dispose();

    return normalized as tf.Tensor3D;
  } catch (error) {
    console.error('Error preprocessing image:', error);
    throw error;
  }
}

/**
 * Load the TensorFlow.js model
 */
export async function loadModel(): Promise<void> {
  if (model) {
    return; // Model already loaded
  }

  if (isModelLoading) {
    // Wait for ongoing load
    while (isModelLoading) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return;
  }

  try {
    isModelLoading = true;

    // Initialize TensorFlow.js
    await initTensorFlow();

    // Load model - import JSON directly
    const modelJsonData = require('../assets/models/model.json');

    // Helper to ensure batch_input_shape exists (Expo sometimes strips it)
    const ensureBatchInputShape = (config: any) => {
      if (!config) return;
      if (config.batch_shape && !config.batch_input_shape) {
        config.batch_input_shape = config.batch_shape;
      }
    };

    const fixLayerConfigs = (layers: any[]) => {
      if (!Array.isArray(layers)) return;
      layers.forEach((layer) => {
        ensureBatchInputShape(layer?.config);

        // Some layers (like Nested Sequential) have their own layers array
        if (layer?.config?.layers) {
          fixLayerConfigs(layer.config.layers);
        }
      });
    };

    // Apply fixes to the model topology
    // Helper to remove augmentation layers that aren't supported in TFJS RN
    const AUGMENTATION_LAYERS = new Set([
      'RandomFlip',
      'RandomRotation',
      'RandomTranslation',
      'RandomZoom',
      'RandomContrast',
    ]);

    const shouldDropLayer = (layer: any) => {
      if (!layer) {
        return true;
      }

      if (AUGMENTATION_LAYERS.has(layer.class_name)) {
        return true;
      }

      // Drop the augmentation Sequential container entirely
      if (
        layer.class_name === 'Sequential' &&
        (layer?.config?.name === 'sequential_1' ||
          layer?.config?.name === 'sequential')
      ) {
        return true;
      }

      return false;
    };

    const filterUnsupportedLayers = (layers: any[] | undefined) => {
      if (!Array.isArray(layers)) return;
      return layers
        .map((layer) => {
          if (!layer) return layer;

          // Process nested configs first
          if (layer?.config?.layers) {
            layer.config.layers = filterUnsupportedLayers(layer.config.layers);
          }
          return layer;
        })
        .filter((layer) => layer && !shouldDropLayer(layer));
    };

    const topology = modelJsonData?.modelTopology;
    const sequentialConfig = topology?.model_config?.config;
    ensureBatchInputShape(sequentialConfig);
    sequentialConfig.layers = filterUnsupportedLayers(sequentialConfig?.layers);
    fixLayerConfigs(sequentialConfig?.layers);

    // Ensure an InputLayer exists at the front with correct shape
    const firstLayer = sequentialConfig.layers?.[0];
    const inputLayerConfig = {
      class_name: 'InputLayer',
      config: {
        batch_input_shape: [null, INPUT_SIZE, INPUT_SIZE, 3],
        dtype: 'float32',
        sparse: false,
        ragged: false,
        name: 'sequential_2/input_layer',
      },
    };

    if (!firstLayer || firstLayer.class_name !== 'InputLayer') {
      sequentialConfig.layers = [inputLayerConfig, ...(sequentialConfig.layers || [])];
    } else {
      ensureBatchInputShape(firstLayer.config);
      firstLayer.config.batch_input_shape = [null, INPUT_SIZE, INPUT_SIZE, 3];
      firstLayer.config.name = 'sequential_2/input_layer';
    }

    // Make sure the first Conv2D layer declares the input shape as well
    const convLayer = sequentialConfig.layers.find(
      (layer: any) => layer?.class_name === 'Conv2D'
    );
    if (convLayer?.config) {
      ensureBatchInputShape(convLayer.config);
      convLayer.config.batch_input_shape = [null, INPUT_SIZE, INPUT_SIZE, 3];
    }

    // Align layer names with weight manifest expectations (sequential_2/...)
    sequentialConfig.layers?.forEach((layer: any) => {
      if (layer?.config?.name && !layer.config.name.startsWith('sequential_2/')) {
        layer.config.name = `sequential_2/${layer.config.name}`;
      }
    });

    // For the weights file, try to load it as an asset
    // In Expo, binary files need special handling
    let weightsUri: string;
    
    try {
      const weightsAssetId = require('../assets/models/group1-shard1of1.bin');
      
      if (typeof weightsAssetId === 'number') {
        // It's an asset ID, use Asset.fromModule
        const weightsAsset = Asset.fromModule(weightsAssetId);
        await weightsAsset.downloadAsync();
        weightsUri = weightsAsset.localUri || weightsAsset.uri;
      } else if (typeof weightsAssetId === 'string') {
        // It's already a URI
        weightsUri = weightsAssetId;
      } else {
        // Try to extract URI from object if it has one
        console.warn('Unexpected weights asset format:', typeof weightsAssetId, weightsAssetId);
        throw new Error('Could not determine weights file location');
      }
    } catch (weightsError) {
      console.error('Error loading weights asset:', weightsError);
      // For development, you might want to host the model files and load from URL
      throw new Error(
        'Failed to load model weights. In Expo, binary assets may require a development build. ' +
        'Alternatively, host the model files and load from a URL.'
      );
    }

    if (!weightsUri) {
      throw new Error('Weights file URI is not available');
    }

    // Create custom IO handler that loads weights from the asset
    const customIO: tf.io.IOHandler = {
      load: async (): Promise<tf.io.ModelArtifacts> => {
        // Fetch the weights file
        const weightsResponse = await fetch(weightsUri);
        if (!weightsResponse.ok) {
          throw new Error(`Failed to fetch weights: ${weightsResponse.statusText}`);
        }
        const weightsBuffer = await weightsResponse.arrayBuffer();

        return {
          modelTopology: modelJsonData.modelTopology,
          weightSpecs: modelJsonData.weightsManifest[0].weights,
          weightData: weightsBuffer,
          format: 'layers-model',
          generatedBy: modelJsonData.generatedBy,
          convertedBy: modelJsonData.convertedBy,
        };
      },
    };

    // Load the model
    model = await tf.loadLayersModel(customIO);

    console.log('Model loaded successfully');
    isModelLoading = false;
  } catch (error) {
    isModelLoading = false;
    console.error('Error loading model:', error);
    throw error;
  }
}

/**
 * Run inference on an image
 */
export async function predictPlantDisease(
  imageUri: string
): Promise<Prediction[]> {
  if (!model) {
    await loadModel();
  }

  if (!model) {
    throw new Error('Model not loaded');
  }

  try {
    // Preprocess image
    const imageTensor = await preprocessImage(imageUri);

    // Add batch dimension: [256, 256, 3] -> [1, 256, 256, 3]
    const batchedTensor = imageTensor.expandDims(0);

    // Run inference
    const predictions = model.predict(batchedTensor) as tf.Tensor;

    // Get predictions as array
    const predictionsArray = await predictions.data();

    // Clean up tensors
    imageTensor.dispose();
    batchedTensor.dispose();
    predictions.dispose();

    // Parse output to get predictions
    const results: Prediction[] = [];

    // Convert to array and get top predictions
    const probabilities = Array.from(predictionsArray);

    // Get top predictions
    const indexed = probabilities
      .map((prob, index) => ({ index, prob: Number(prob) }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, 5); // Top 5 predictions

    indexed.forEach(({ index, prob }) => {
      if (index < CLASS_NAMES.length && prob > 0.01) {
        results.push({
          disease: CLASS_NAMES[index],
          confidence: Math.round(prob * 100),
        });
      }
    });

    return results.length > 0
      ? results
      : [{ disease: 'Unknown', confidence: 0 }];
  } catch (error) {
    console.error('Error running prediction:', error);
    throw error;
  }
}

/**
 * Dispose of the model
 */
export function disposeModel(): void {
  if (model) {
    try {
      model.dispose();
    } catch (error) {
      console.error('Error disposing model:', error);
    }
    model = null;
  }
}
