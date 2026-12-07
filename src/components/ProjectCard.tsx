import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Project } from "../data/portfolioData";

interface ProjectCardProps {
  project: Project;
  isWide?: boolean;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ProjectCard({
  project,
  isWide = false,
  onPress,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  return (
    <View style={[styles.card, isWide && styles.cardWide]}>
      <TouchableOpacity style={styles.mainRow} onPress={onPress}>
        <Image source={{ uri: project.image }} style={styles.thumb} />
        <View style={styles.info}>
          <Text style={styles.title}>{project.name}</Text>
          <Text numberOfLines={2} style={styles.desc}>
            {project.description}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.editButton} onPress={onEdit}>
          <Text style={styles.editText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
          <Text style={styles.deleteText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1E1E2E",
    width: "100%",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#313244",
  },
  cardWide: {
    width: "48%",
  },
  mainRow: {
    flexDirection: "row",
  },
  thumb: {
    width: 90,
    height: 120,
  },
  info: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#CDD6F4",
    marginBottom: 4,
  },
  desc: {
    fontSize: 13,
    color: "#A6ADC8",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: "#313244",
  },
  editButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#313244",
    marginRight: 8,
  },
  editText: {
    color: "#89DCEB",
    fontWeight: "600",
    fontSize: 13,
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#313244",
  },
  deleteText: {
    color: "#F38BA8",
    fontWeight: "600",
    fontSize: 13,
  },
});
