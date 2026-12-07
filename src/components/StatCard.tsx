import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  isWide?: boolean;
}

export default function StatCard({
  title,
  value,
  subtitle,
  isWide = false,
}: StatCardProps) {
  return (
    <View style={[styles.card, isWide && styles.cardWide]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1E1E2E",
    width: "100%",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#313244",
    alignItems: "center",
  },
  cardWide: {
    width: "48%",
  },
  title: {
    color: "#F5C2E7",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    textAlign: "center",
  },
  value: {
    color: "#89DCEB",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    color: "#A6ADC8",
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },
});
