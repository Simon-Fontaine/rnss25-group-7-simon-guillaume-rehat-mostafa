import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface MapSettingsState {
  searchRadius: number;
}

interface MapSettingsContextType extends MapSettingsState {
  setSearchRadius: (radius: number) => void;
}

const STORAGE_KEY = "searchRadius";

const MapSettingsContext = createContext<MapSettingsContextType | null>(null);

export function useMapSettings() {
  const ctx = useContext(MapSettingsContext);
  if (!ctx) {
    throw new Error("useMapSettings must be used within a MapSettingsProvider");
  }
  return ctx;
}

export function MapSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [searchRadius, setRadiusState] = useState<number>(10);

  // Load stored radius on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (value) {
        const parsed = parseFloat(value);
        if (!Number.isNaN(parsed)) {
          setRadiusState(parsed);
        }
      }
    });
  }, []);

  const setSearchRadius = useCallback(async (radius: number) => {
    setRadiusState(radius);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, radius.toString());
    } catch (err) {
      console.error("Failed to persist search radius", err);
    }
  }, []);

  return (
    <MapSettingsContext.Provider value={{ searchRadius, setSearchRadius }}>
      {children}
    </MapSettingsContext.Provider>
  );
}
