import { CreateBoxData } from "@/api/bookBoxes";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { FormInput } from "@/components/FormInput";
import { useCreateBookBox } from "@/hooks/useBookBoxes";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

interface PlaceDetails {
  latitude: number;
  longitude: number;
  address: string;
}

interface CreateBoxModalProps {
  visible: boolean;
  onClose: () => void;
  initialLocation?: { latitude: number; longitude: number };
}

export function CreateBoxModal({
  visible,
  onClose,
  initialLocation,
}: CreateBoxModalProps) {
  const createBoxMutation = useCreateBookBox();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    rules: "",
    contact_info: "",
    access_hours: "",
  });

  const [locationMode, setLocationMode] = useState<"current" | "custom">(
    "current"
  );
  const [customAddress, setCustomAddress] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<PlaceDetails | null>(null);
  const [currentLocationData, setCurrentLocationData] =
    useState<PlaceDetails | null>(null);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);

  // Fetch current location address when modal opens
  React.useEffect(() => {
    if (visible && initialLocation && locationMode === "current") {
      fetchCurrentLocationAddress();
    }
  }, [visible, initialLocation, locationMode]);

  const fetchCurrentLocationAddress = useCallback(async () => {
    if (!initialLocation) return;

    setIsLoadingAddress(true);
    try {
      const [address] = await Location.reverseGeocodeAsync(initialLocation);
      if (address) {
        const formattedAddress = [
          address.name,
          address.street,
          address.city,
          address.region,
          address.country,
        ]
          .filter(Boolean)
          .join(", ");

        setCurrentLocationData({
          latitude: initialLocation.latitude,
          longitude: initialLocation.longitude,
          address: formattedAddress,
        });
      }
    } catch (error) {
      console.error("Error fetching current address:", error);
      setCurrentLocationData(null);
    } finally {
      setIsLoadingAddress(false);
    }
  }, [initialLocation]);

  // Fetch place details from Google Places API
  const fetchPlaceDetails = useCallback(
    async (placeId: string): Promise<PlaceDetails | null> => {
      if (!GOOGLE_PLACES_API_KEY) {
        console.error("Google Places API key not found");
        return null;
      }

      try {
        const response = await fetch(
          `https://places.googleapis.com/v1/places/${placeId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
              "X-Goog-FieldMask": "location,formattedAddress",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.location && data.formattedAddress) {
          return {
            latitude: data.location.latitude,
            longitude: data.location.longitude,
            address: data.formattedAddress,
          };
        }

        return null;
      } catch (error) {
        console.error("Error fetching place details:", error);
        return null;
      }
    },
    []
  );

  const handleAddressSelect = useCallback(
    async (address: string, placeId: string) => {
      setCustomAddress(address);

      // Fetch detailed place information including coordinates
      const placeDetails = await fetchPlaceDetails(placeId);
      if (placeDetails) {
        setSelectedPlace(placeDetails);
      } else {
        // Fallback: try to geocode the address
        try {
          const geocoded = await Location.geocodeAsync(address);
          if (geocoded.length > 0) {
            setSelectedPlace({
              latitude: geocoded[0].latitude,
              longitude: geocoded[0].longitude,
              address: address,
            });
          }
        } catch (error) {
          console.error("Geocoding fallback failed:", error);
          setSelectedPlace(null);
        }
      }
    },
    [fetchPlaceDetails]
  );

  const handleCreate = useCallback(async () => {
    // Validate required fields
    if (!formData.name.trim()) {
      Alert.alert("Error", "Please enter a name for your book box");
      return;
    }

    // Get location data based on selected mode
    let locationData: PlaceDetails | null = null;

    if (locationMode === "current") {
      locationData = currentLocationData;
      if (!locationData) {
        Alert.alert("Error", "Current location not available");
        return;
      }
    } else {
      locationData = selectedPlace;
      if (!locationData) {
        Alert.alert("Error", "Please select a valid address");
        return;
      }
    }

    const boxData: CreateBoxData = {
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      address: locationData.address,
      rules: formData.rules.trim() || undefined,
      contact_info: formData.contact_info.trim() || undefined,
      access_hours: formData.access_hours.trim() || undefined,
    };

    try {
      await createBoxMutation.mutateAsync(boxData);
      handleClose();
    } catch (error) {
      // Error handled by mutation
    }
  }, [
    formData,
    locationMode,
    currentLocationData,
    selectedPlace,
    createBoxMutation,
  ]);

  const handleClose = useCallback(() => {
    // Reset form state
    setFormData({
      name: "",
      description: "",
      rules: "",
      contact_info: "",
      access_hours: "",
    });
    setLocationMode("current");
    setCustomAddress("");
    setSelectedPlace(null);
    setCurrentLocationData(null);
    onClose();
  }, [onClose]);

  const updateFormField = useCallback(
    (field: keyof typeof formData) => (value: string) =>
      setFormData((prev) => ({ ...prev, [field]: value })),
    []
  );

  const isFormValid =
    formData.name.trim() &&
    ((locationMode === "current" && currentLocationData) ||
      (locationMode === "custom" && selectedPlace));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet">
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-row items-center justify-between border-b border-gray-200 px-6 py-4">
          <Text className="text-lg font-semibold text-gray-900">
            Create Book Box
          </Text>
          <TouchableOpacity onPress={handleClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-6 py-4"
          keyboardShouldPersistTaps="handled">
          <FormInput
            label="Box Name"
            placeholder="Enter a name for your book box"
            value={formData.name}
            onChangeText={updateFormField("name")}
            editable={!createBoxMutation.isPending}
          />

          <FormInput
            label="Description (Optional)"
            placeholder="Describe your book box"
            value={formData.description}
            onChangeText={updateFormField("description")}
            multiline
            numberOfLines={3}
            editable={!createBoxMutation.isPending}
          />

          {/* Location Selection */}
          <Text className="mb-2 text-base font-medium text-gray-900">
            Location
          </Text>
          <View className="mb-4 flex-row gap-3">
            <TouchableOpacity
              className={`flex-1 rounded-lg border-2 px-4 py-3 ${
                locationMode === "current"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 bg-white"
              }`}
              onPress={() => {
                setLocationMode("current");
                setSelectedPlace(null);
              }}
              disabled={createBoxMutation.isPending}>
              <Text
                className={`text-center font-medium ${
                  locationMode === "current" ? "text-blue-600" : "text-gray-700"
                }`}>
                Current Location
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 rounded-lg border-2 px-4 py-3 ${
                locationMode === "custom"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 bg-white"
              }`}
              onPress={() => setLocationMode("custom")}
              disabled={createBoxMutation.isPending}>
              <Text
                className={`text-center font-medium ${
                  locationMode === "custom" ? "text-blue-600" : "text-gray-700"
                }`}>
                Custom Address
              </Text>
            </TouchableOpacity>
          </View>

          {/* Location Display */}
          {locationMode === "current" ? (
            <View className="mb-4 rounded-lg border border-gray-300 bg-gray-50 px-4 py-3">
              {isLoadingAddress ? (
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="#6B7280" />
                  <Text className="ml-2 text-gray-600">
                    Fetching address...
                  </Text>
                </View>
              ) : (
                <Text className="text-gray-700">
                  {currentLocationData?.address || "Unable to fetch address"}
                </Text>
              )}
            </View>
          ) : (
            <View className="mb-4">
              <AddressAutocomplete
                value={customAddress}
                onChangeText={setCustomAddress}
                onSelectAddress={handleAddressSelect}
                placeholder="Search for an address"
                editable={!createBoxMutation.isPending}
              />
              {selectedPlace && (
                <View className="mt-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2">
                  <Text className="text-sm text-green-800">
                    ✓ Location confirmed: {selectedPlace.address}
                  </Text>
                </View>
              )}
            </View>
          )}

          <FormInput
            label="Access Hours (Optional)"
            placeholder="e.g., 9:00 AM - 6:00 PM"
            value={formData.access_hours}
            onChangeText={updateFormField("access_hours")}
            editable={!createBoxMutation.isPending}
          />

          <FormInput
            label="Rules (Optional)"
            placeholder="Any rules for using your book box"
            value={formData.rules}
            onChangeText={updateFormField("rules")}
            multiline
            numberOfLines={3}
            editable={!createBoxMutation.isPending}
          />

          <FormInput
            label="Contact Info (Optional)"
            placeholder="How can people reach you?"
            value={formData.contact_info}
            onChangeText={updateFormField("contact_info")}
            editable={!createBoxMutation.isPending}
          />

          <TouchableOpacity
            className={`mt-6 flex-row items-center justify-center rounded-lg px-6 py-4 ${
              isFormValid && !createBoxMutation.isPending
                ? "bg-blue-500"
                : "bg-gray-300"
            }`}
            onPress={handleCreate}
            disabled={!isFormValid || createBoxMutation.isPending}>
            {createBoxMutation.isPending && (
              <ActivityIndicator size="small" color="white" className="mr-2" />
            )}
            <Text
              className={`text-lg font-semibold ${
                isFormValid && !createBoxMutation.isPending
                  ? "text-white"
                  : "text-gray-500"
              }`}>
              Create Book Box
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
