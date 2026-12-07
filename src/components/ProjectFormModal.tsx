import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Project } from "../data/portfolioData";

export type ProjectFormData = {
  name: string;
  description: string;
  technologies: string[];
};

type Props = {
  visible: boolean;
  project: Project | null; // null = agregar proyecto nuevo
  onCancel: () => void;
  onSave: (data: ProjectFormData) => void;
};

export default function ProjectFormModal({
  visible,
  project,
  onCancel,
  onSave,
}: Props) {
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [techText, setTechText] = useState<string>("");
  const [error, setError] = useState<string>("");

  // Cada vez que se abre el modal, se llenan los campos
  useEffect(() => {
    if (visible) {
      setName(project?.name ?? "");
      setDescription(project?.description ?? "");
      setTechText(project ? project.technologies.join(", ") : "");
      setError("");
    }
  }, [visible, project]);

  const handleSave = () => {
    if (name.trim() === "" || description.trim() === "") {
      setError("El nombre y la descripción son obligatorios.");
      return;
    }
    const technologies = techText
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t !== "");

    onSave({
      name: name.trim(),
      description: description.trim(),
      technologies,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modalCard}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.modalTitle}>
              {project ? "Editar proyecto" : "Agregar proyecto"}
            </Text>

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Nombre del proyecto"
              placeholderTextColor="#A6ADC8"
            />

            <Text style={styles.label}>Descripción</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={description}
              onChangeText={setDescription}
              placeholder="Descripción del proyecto"
              placeholderTextColor="#A6ADC8"
              multiline
            />

            <Text style={styles.label}>Tecnologías (separadas por coma)</Text>
            <TextInput
              style={styles.input}
              value={techText}
              onChangeText={setTechText}
              placeholder="React Native, TypeScript, Expo"
              placeholderTextColor="#A6ADC8"
            />

            {error !== "" && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.buttonsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#1E1E2E",
    borderRadius: 14,
    padding: 18,
    width: "100%",
    maxWidth: 500,
    maxHeight: "90%",
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#313244",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#CDD6F4",
    marginBottom: 14,
  },
  label: {
    color: "#F5C2E7",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#11111B",
    color: "#CDD6F4",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#313244",
    fontSize: 14,
    marginBottom: 14,
  },
  inputMultiline: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  errorText: {
    color: "#F38BA8",
    fontSize: 13,
    marginBottom: 10,
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  cancelButton: {
    backgroundColor: "#313244",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 18,
    marginRight: 10,
  },
  cancelButtonText: {
    color: "#CDD6F4",
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#CBA6F7",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  saveButtonText: {
    color: "#11111B",
    fontWeight: "bold",
  },
});
