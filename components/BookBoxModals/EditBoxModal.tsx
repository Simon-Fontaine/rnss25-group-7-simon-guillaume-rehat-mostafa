import { NearbyBox } from "@/api/bookBoxes";
import { FormInput } from "@/components/FormInput";
import { useDeleteBookBox, useUpdateBookBox } from "@/hooks/useBookBoxes";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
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

interface EditBoxModalProps {
  visible: boolean;
  onClose: () => void;
  box: NearbyBox | null;
}

export function EditBoxModal({ visible, onClose, box }: EditBoxModalProps) {
  const updateBoxMutation = useUpdateBookBox();
  const deleteBoxMutation = useDeleteBookBox();
  const [formData, setFormData] = useState({
    name: box?.name || "",
    description: box?.description || "",
    rules: box?.rules || "",
    contact_info: box?.contact_info || "",
    access_hours: box?.access_hours || "",
  });

  React.useEffect(() => {
    if (box && visible) {
      setFormData({
        name: box.name,
        description: box.description || "",
        rules: box.rules || "",
        contact_info: box.contact_info || "",
        access_hours: box.access_hours || "",
      });
    }
  }, [box, visible]);

  const handleUpdate = async () => {
    if (!box) return;

    const updates = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      rules: formData.rules.trim() || null,
      contact_info: formData.contact_info.trim() || null,
      access_hours: formData.access_hours.trim() || null,
    };

    try {
      await updateBoxMutation.mutateAsync({ boxId: box.id, updates });
      onClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleDelete = () => {
    if (!box) return;
    Alert.alert("Delete Box", "Are you sure you want to delete this box?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteBoxMutation.mutateAsync(box.id);
            onClose();
          } catch (error) {
            // Error handled by mutation
          }
        },
      },
    ]);
  };

  if (!box) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet">
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-row items-center justify-between border-b border-gray-200 px-6 py-4">
          <Text className="text-lg font-semibold text-gray-900">
            Edit Book Box
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 px-6 py-4">
          <FormInput
            label="Box Name"
            placeholder="Enter a name for your book box"
            value={formData.name}
            onChangeText={(value) =>
              setFormData((prev) => ({ ...prev, name: value }))
            }
            editable={!updateBoxMutation.isPending}
          />

          <FormInput
            label="Description (Optional)"
            placeholder="Describe your book box"
            value={formData.description}
            onChangeText={(value) =>
              setFormData((prev) => ({ ...prev, description: value }))
            }
            multiline
            numberOfLines={3}
            editable={!updateBoxMutation.isPending}
          />

          <FormInput
            label="Access Hours (Optional)"
            placeholder="e.g., 9:00 AM - 6:00 PM"
            value={formData.access_hours}
            onChangeText={(value) =>
              setFormData((prev) => ({ ...prev, access_hours: value }))
            }
            editable={!updateBoxMutation.isPending}
          />

          <FormInput
            label="Rules (Optional)"
            placeholder="Any rules for using your book box"
            value={formData.rules}
            onChangeText={(value) =>
              setFormData((prev) => ({ ...prev, rules: value }))
            }
            multiline
            numberOfLines={3}
            editable={!updateBoxMutation.isPending}
          />

          <FormInput
            label="Contact Info (Optional)"
            placeholder="How can people reach you?"
            value={formData.contact_info}
            onChangeText={(value) =>
              setFormData((prev) => ({ ...prev, contact_info: value }))
            }
            editable={!updateBoxMutation.isPending}
          />

          <TouchableOpacity
            className={`mt-6 flex-row items-center justify-center rounded-lg bg-blue-500 px-6 py-4 ${
              updateBoxMutation.isPending ? "opacity-50" : ""
            }`}
            onPress={handleUpdate}
            disabled={updateBoxMutation.isPending}>
            {updateBoxMutation.isPending && (
              <ActivityIndicator size="small" color="white" className="mr-2" />
            )}
            <Text className="text-lg font-semibold text-white">
              Update Book Box
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`mt-4 flex-row items-center justify-center rounded-lg bg-red-500 px-6 py-4 ${
              deleteBoxMutation.isPending ? "opacity-50" : ""
            }`}
            onPress={handleDelete}
            disabled={deleteBoxMutation.isPending}>
            {deleteBoxMutation.isPending && (
              <ActivityIndicator size="small" color="white" className="mr-2" />
            )}
            <Text className="text-lg font-semibold text-white">Delete Box</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
