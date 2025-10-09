import { NearbyBox } from "@/api/bookBoxes";
import {
  BoxDetailsModal,
  CreateBoxModal,
  EditBoxModal,
} from "@/components/BookBoxModals";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RadiusSelector } from "@/components/RadiusSelector";
import { useAuth } from "@/contexts/AuthContext";
import { useMapSettings } from "@/contexts/MapSettingsContext";
import { useLocation, useNearbyBookBoxes } from "@/hooks/useBookBoxes";
import { calculateDistance } from "@/utils/location";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, {
  Marker,
  PROVIDER_DEFAULT,
  PROVIDER_GOOGLE,
} from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MapScreen() {
  const { profile } = useAuth();
  const { searchRadius, setSearchRadius } = useMapSettings();
  const [refreshing, setRefreshing] = useState(false);
  const locationRef = useRef<{ latitude: number; longitude: number } | null>(
    null
  );
  const mapRef = useRef<MapView | null>(null);

  const {
    data: userLocation,
    isLoading: locationLoading,
    error: locationError,
    refetch: refetchLocation,
  } = useLocation();

  // Update location ref when location changes
  useEffect(() => {
    if (userLocation) {
      locationRef.current = {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      };
    }
  }, [userLocation]);

  const {
    data: nearbyBoxes = [],
    isLoading: boxesLoading,
    error: boxesError,
    refetch: refetchBoxes,
  } = useNearbyBookBoxes(
    userLocation?.latitude,
    userLocation?.longitude,
    searchRadius
  );

  const [selectedBox, setSelectedBox] = useState<NearbyBox | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Auto-refresh boxes when location changes significantly
  useEffect(() => {
    if (userLocation && locationRef.current) {
      const distance = calculateDistance(
        locationRef.current.latitude,
        locationRef.current.longitude,
        userLocation.latitude,
        userLocation.longitude
      );

      // Refetch if moved more than 100 meters
      if (distance > 0.1) {
        refetchBoxes();
      }
    }
  }, [userLocation, refetchBoxes]);

  const handleMarkerPress = useCallback((box: NearbyBox) => {
    setSelectedBox(box);
    setShowDetailsModal(true);
  }, []);

  const handleEditBox = useCallback(() => {
    setShowDetailsModal(false);
    setShowEditModal(true);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setShowEditModal(false);
    setSelectedBox(null);
    // Refetch boxes after edit
    refetchBoxes();
  }, [refetchBoxes]);

  const handleCloseDetails = useCallback(() => {
    setShowDetailsModal(false);
    setSelectedBox(null);
  }, []);

  const handleCloseCreate = useCallback(() => {
    setShowCreateModal(false);
    // Refetch boxes after creation
    refetchBoxes();
  }, [refetchBoxes]);

  const isOwner = useCallback(
    (box: NearbyBox | null): boolean => {
      if (!box || !profile?.username) return false;
      return profile.username === box.creator_username;
    },
    [profile?.username]
  );

  const handleRadiusChange = useCallback(
    (newRadius: number) => {
      setSearchRadius(newRadius);
    },
    [setSearchRadius]
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Refetch location and boxes
      await Promise.all([refetchLocation(), refetchBoxes()]);
    } catch (error) {
      console.error("Error refreshing map data:", error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchLocation, refetchBoxes]);

  const centerMapOnUser = useCallback(() => {
    if (mapRef.current && userLocation) {
      mapRef.current.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    }
  }, [userLocation]);

  // Handle initial map region
  const getInitialRegion = useCallback(() => {
    if (userLocation) {
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }
    // Default to a general location if user location not available
    return {
      latitude: 37.78825,
      longitude: -122.4324,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
  }, [userLocation]);

  if (locationLoading && !userLocation) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="mt-4 text-gray-600">Getting your location...</Text>
      </SafeAreaView>
    );
  }

  if (locationError || !userLocation) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <ScrollView
          contentContainerStyle={{ flex: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={["#3B82F6"]}
            />
          }>
          <View className="flex-1 items-center justify-center px-6">
            <Ionicons name="location-outline" size={64} color="#9CA3AF" />
            <Text className="mt-4 text-center text-lg text-gray-600">
              Location access is required to show nearby book boxes
            </Text>
            <Text className="mt-2 text-center text-sm text-gray-500">
              Please enable location permissions in your device settings
            </Text>
            <TouchableOpacity
              className="mt-4 rounded-lg bg-blue-500 px-6 py-3"
              onPress={onRefresh}>
              <Text className="font-semibold text-white">Try Again</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <ErrorBoundary>
      <View className="flex-1">
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          provider={Platform.OS === "ios" ? PROVIDER_DEFAULT : PROVIDER_GOOGLE}
          initialRegion={getInitialRegion()}
          showsUserLocation
          showsCompass={false}
          showsMyLocationButton={false}
          userInterfaceStyle="light"
          loadingEnabled={true}
          loadingIndicatorColor="#3B82F6"
          loadingBackgroundColor="#FFFFFF"
          onUserLocationChange={(event) => {
            // Update location if user moves significantly
            const newLocation = event.nativeEvent.coordinate;
            if (newLocation && locationRef.current) {
              const distance = calculateDistance(
                locationRef.current.latitude,
                locationRef.current.longitude,
                newLocation.latitude,
                newLocation.longitude
              );
              if (distance > 0.05) {
                // 50 meters
                refetchLocation();
              }
            }
          }}>
          {nearbyBoxes.map((box) => (
            <Marker
              key={box.id}
              coordinate={{
                latitude: box.latitude,
                longitude: box.longitude,
              }}
              title={box.name}
              description={`${box.available_books_count} books available`}
              pinColor={isOwner(box) ? "#EF4444" : "#3B82F6"}
              onPress={() => handleMarkerPress(box)}
            />
          ))}
        </MapView>

        {/* Header */}
        <SafeAreaView className="absolute left-0 right-0 top-0" edges={["top"]}>
          <View className="mx-4 mt-2 rounded-lg bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-lg font-semibold text-gray-900">
                  Book Boxes Nearby
                </Text>
                <Text className="text-sm text-gray-600">
                  {boxesLoading
                    ? "Loading..."
                    : boxesError
                      ? "Error loading boxes"
                      : `${nearbyBoxes.length} box${nearbyBoxes.length !== 1 ? "es" : ""} found`}
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <RadiusSelector
                  currentRadius={searchRadius}
                  onRadiusChange={handleRadiusChange}
                />
                <TouchableOpacity
                  onPress={onRefresh}
                  className="rounded-full bg-gray-100 p-2"
                  disabled={refreshing || boxesLoading}>
                  <Ionicons
                    name="refresh"
                    size={20}
                    color={refreshing || boxesLoading ? "#9CA3AF" : "#6B7280"}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={centerMapOnUser}
                  className="rounded-full bg-gray-100 p-2">
                  <Ionicons name="locate" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </SafeAreaView>

        {/* Error Message */}
        {boxesError && !boxesLoading && (
          <View className="absolute bottom-24 left-4 right-4">
            <View className="rounded-lg bg-red-50 p-4">
              <View className="flex-row items-center">
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <Text className="ml-2 flex-1 text-red-700">
                  Failed to load book boxes
                </Text>
                <TouchableOpacity
                  onPress={() => refetchBoxes()}
                  className="rounded bg-red-500 px-3 py-1">
                  <Text className="text-sm text-white">Retry</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Loading Indicator */}
        {(boxesLoading || refreshing) && (
          <View className="absolute bottom-32 left-4 right-4">
            <View className="rounded-lg bg-blue-50 p-4">
              <View className="flex-row items-center justify-center">
                <ActivityIndicator size="small" color="#3B82F6" />
                <Text className="ml-2 text-blue-700">
                  {refreshing ? "Refreshing..." : "Loading book boxes..."}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Create Box FAB */}
        <TouchableOpacity
          className="absolute bottom-8 right-6 h-14 w-14 items-center justify-center rounded-full bg-blue-500 shadow-lg"
          onPress={() => setShowCreateModal(true)}
          activeOpacity={0.8}>
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>

        {/* Legend */}
        <View className="absolute bottom-8 left-6">
          <View className="rounded-lg bg-white/90 p-3 shadow-lg backdrop-blur">
            <View className="mb-2 flex-row items-center">
              <View className="mr-2 h-3 w-3 rounded-full bg-blue-500" />
              <Text className="text-xs text-gray-700">Community boxes</Text>
            </View>
            <View className="flex-row items-center">
              <View className="mr-2 h-3 w-3 rounded-full bg-red-500" />
              <Text className="text-xs text-gray-700">Your boxes</Text>
            </View>
          </View>
        </View>

        {/* Modals */}
        <CreateBoxModal
          visible={showCreateModal}
          onClose={handleCloseCreate}
          initialLocation={userLocation}
        />

        <BoxDetailsModal
          visible={showDetailsModal}
          onClose={handleCloseDetails}
          box={selectedBox}
          onEdit={
            selectedBox && isOwner(selectedBox) ? handleEditBox : undefined
          }
        />

        <EditBoxModal
          visible={showEditModal}
          onClose={handleCloseEdit}
          box={selectedBox}
        />
      </View>
    </ErrorBoundary>
  );
}
