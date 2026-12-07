import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  value: string | number;
  wide?: boolean;
};

export default function StatCard({ title, value, wide }: Props) {
  return (
    <View style={[styles.card, wide && styles.cardWide]}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1E1E2E",
    width: "48%",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#313244",
    alignItems: "center",
  },
  cardWide: {
    width: "31%",
  },
  value: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#CBA6F7",
    textAlign: "center",
    marginBottom: 6,
  },
  title: {
    fontSize: 13,
    color: "#BAC2DE",
    textAlign: "center",
  },
});
