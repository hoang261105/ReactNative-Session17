import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text } from "react-native";
import PositionForm from "../../../components/PositionForm";
import { usePositions } from "../../../hooks/usePositions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePositionById } from "@/apis/position.api";
import axios from "axios";

export default function EditPositionScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();
  
  const { getPositionById, updatePosition, loading } = usePositions();

  const { mutate, isPending } = useMutation<any, unknown, { id: number; data: any }>({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      updatePositionById(data, id),
    onSuccess: (data) => {
      // Lưu dữ liệu liệu vào cache
      queryClient.invalidateQueries({
        queryKey: ["positions"],
      });

      // Hiển thị thông báo
      Alert.alert("Thành công", data.message);

      // Chuyển trang
      if (router.canGoBack()) {
        router.back();
      }
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error)) {
        Alert.alert("Cảnh báo", error?.response?.data?.message);
      }
    },
  })

  const position = getPositionById(+id);

  const handleUpdatePosition = async (data: any) => {
    if (position) {
      mutate({ id: Number(id), data });
    }
  };

  if (isPending) {
    return <ActivityIndicator size={"large"} />;
  }

  if (loading) return <ActivityIndicator size="large" />;
  if (!position)
    return <Text style={styles.errorText}>Không tìm thấy vị trí.</Text>;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <PositionForm
        onSubmit={handleUpdatePosition}
        initialValues={{
          positionName: position.positionName,
          description: position.description,
          positionStatus: position.positionStatus,
        }}
        submitButtonText="Cập nhật"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  errorText: { textAlign: "center", marginTop: 50, fontSize: 18, color: "red" },
});
