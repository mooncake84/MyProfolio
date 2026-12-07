import React, { useEffect, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Project } from "../data/portfolioData";

export interface ProjectFormData {
  name: string;
  description: string;
  technologies: string[];
}

interface EditProjectModalProps {
  visible: boolean;
  project: Project | null; // null = agregar proyecto nuevo
  onCancel: () => void;
  onSave: (data: ProjectFormData) => void;
}

export default function EditProjectModal({
  visible,
  project,
  onCancel,
  onSave,
}: EditProjectModalProps) {
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [techText, setTechText] = useState<string>("");
  const [error, setError] = useState<string>("");

  // Cada vez que se abre el modal, se llenan los campos con el proyecto
  useEffect(() => {
    if (visible) {
      setName(project?.name ?? "");
      setDescription(project?.description ?? "");
      setTechText(project?.technologies.join(", ") ?? "");
      setError("");
    }
  }, [visible, project]);

  const handleSave = () => {
    if (name.trim().length === 0) {
      setError("El nombre no puede estar vacío.");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      technologies: techText
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0),
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.box}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>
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
              placeholder="React Native, TypeScript"
              placeholderTextColor="#A6ADC8"
            />

            {error.length > 0 && <Text style={styles.error}>{error}</Text>}

            <View style={styles.buttonsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  box: {
    backgroundColor: "#1E1E2E",
    borderRadius: 14,
    padding: 18,
    maxHeight: "90%",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#313244",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#CDD6F4",
    marginBottom: 12,
  },
  label: {
    color: "#F5C2E7",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: "#11111B",
    color: "#CDD6F4",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#313244",
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  inputMultiline: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  error: {
    color: "#F38BA8",
    marginTop: 8,
    fontSize: 13,
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 16,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: "#313244",
    marginRight: 8,
  },
  cancelText: {
    color: "#CDD6F4",
    fontWeight: "600",
  },
  saveButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: "#CBA6F7",
  },
  saveText: {
    color: "#11111B",
    fontWeight: "bold",
  },
});
