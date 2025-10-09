import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

interface PlacePrediction {
  place: string;
  placeId: string;
  text: {
    text: string;
    matches?: {
      endOffset: number;
    }[];
  };
  structuredFormat: {
    mainText: {
      text: string;
      matches?: {
        endOffset: number;
      }[];
    };
    secondaryText: {
      text: string;
    };
  };
  types: string[];
}

interface AutocompleteResponse {
  suggestions: {
    placePrediction: PlacePrediction;
  }[];
}

interface AddressAutocompleteProps {
  value: string;
  onChangeText: (text: string) => void;
  onSelectAddress: (address: string, placeId: string) => void;
  placeholder?: string;
  editable?: boolean;
}

export function AddressAutocomplete({
  value,
  onChangeText,
  onSelectAddress,
  placeholder = "Enter address",
  editable = true,
}: AddressAutocompleteProps) {
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);
  const debouncedQuery = useDebouncedValue(value, 300);
  const inputRef = useRef<TextInput>(null);
  const justSelectedRef = useRef(false);
  const lastSelectedValueRef = useRef<string>("");

  const fetchPredictions = useCallback(async (input: string) => {
    if (!input.trim() || !GOOGLE_PLACES_API_KEY) {
      setPredictions([]);
      setShowPredictions(false);
      return;
    }

    setIsLoading(true);
    try {
      console.log("Fetching address predictions for:", input);
      const response = await fetch(
        "https://places.googleapis.com/v1/places:autocomplete",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
          },
          body: JSON.stringify({
            input: input,
            languageCode: "en",
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: AutocompleteResponse = await response.json();

      if (data.suggestions && data.suggestions.length > 0) {
        const newPredictions = data.suggestions.map((s) => s.placePrediction);
        setPredictions(newPredictions);
        setShowPredictions(true);
      } else {
        setPredictions([]);
        setShowPredictions(false);
      }
    } catch (error) {
      console.error("Error fetching address predictions:", error);
      setPredictions([]);
      setShowPredictions(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    // Check if this is the result of a selection
    if (
      justSelectedRef.current &&
      debouncedQuery === lastSelectedValueRef.current
    ) {
      justSelectedRef.current = false;
      return;
    }

    if (debouncedQuery.length > 2) {
      fetchPredictions(debouncedQuery);
    } else {
      setPredictions([]);
      setShowPredictions(false);
    }
  }, [debouncedQuery, fetchPredictions]);

  const handleSelectPrediction = (prediction: PlacePrediction) => {
    const selectedText = prediction.text.text;
    justSelectedRef.current = true;
    lastSelectedValueRef.current = selectedText;

    setPredictions([]);
    setShowPredictions(false);
    onChangeText(selectedText);
    onSelectAddress(selectedText, prediction.placeId);

    // Blur the input
    inputRef.current?.blur();
  };

  const handleTextChange = (text: string) => {
    // If user is manually typing (not a selection), reset the refs
    if (!justSelectedRef.current) {
      lastSelectedValueRef.current = "";
    }

    onChangeText(text);

    if (!text.trim()) {
      setPredictions([]);
      setShowPredictions(false);
    }
  };

  const handleClearText = () => {
    justSelectedRef.current = false;
    lastSelectedValueRef.current = "";
    onChangeText("");
    setPredictions([]);
    setShowPredictions(false);
  };

  return (
    <View className="relative">
      <View className="relative">
        <TextInput
          ref={inputRef}
          className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-4 pr-10 text-base"
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={handleTextChange}
          onFocus={() => {
            if (predictions.length > 0 && !justSelectedRef.current) {
              setShowPredictions(true);
            }
          }}
          editable={editable}
        />
        {isLoading && (
          <View className="absolute right-3 top-4">
            <ActivityIndicator size="small" color="#3B82F6" />
          </View>
        )}
        {!isLoading && value.length > 0 && (
          <TouchableOpacity
            className="absolute right-3 top-4"
            onPress={handleClearText}>
            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>

      {showPredictions && predictions.length > 0 && (
        <View className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 rounded-lg border border-gray-200 bg-white shadow-lg">
          <View>
            {predictions.map((item, index) => (
              <TouchableOpacity
                key={item.placeId}
                className={`px-4 py-3 ${
                  index < predictions.length - 1
                    ? "border-b border-gray-100"
                    : ""
                }`}
                onPress={() => handleSelectPrediction(item)}>
                <Text className="text-sm font-medium text-gray-900">
                  {item.structuredFormat.mainText.text}
                </Text>
                <Text className="text-xs text-gray-600">
                  {item.structuredFormat.secondaryText.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
