import React from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity } from "react-native";
import { Project } from "../data/portfolioData";

type Props = {
  project: Project;
  wide?: boolean;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function ProjectCard({
  project,
  wide,
  onPress,
  onEdit,
  onDelete,
}: Props) {
  return (
    <TouchableOpacity
      style={[styles.projectCard, wide && styles.projectCardWide]}
      onPress={onPress}
    >
      <Image source={{ uri: project.image }} style={styles.projectImageThumb} />
      <View style={styles.projectInfo}>
        <Text style={styles.projectCardTitle}>{project.name}</Text>
        <Text numberOfLines={2} style={styles.projectCardDesc}>
          {project.description}
        </Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Text style={styles.editButtonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
            <Text style={styles.deleteButtonText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  projectCard: {
    backgroundColor: "#1E1E2E",
    width: "100%",
    borderRadius: 12,
    flexDirection: "row",
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#313244",
  },
  projectCardWide: {
    width: "48%",
  },
  projectImageThumb: {
    width: 90,
    minHeight: 130,
  },
  projectInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  projectCardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#CDD6F4",
    marginBottom: 4,
  },
  projectCardDesc: {
    fontSize: 13,
    color: "#A6ADC8",
  },
  actionsRow: {
    flexDirection: "row",
    marginTop: 10,
  },
  editButton: {
    backgroundColor: "#313244",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  editButtonText: {
    color: "#89DCEB",
    fontSize: 13,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#313244",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: "#F38BA8",
    fontSize: 13,
    fontWeight: "600",
  },
});
