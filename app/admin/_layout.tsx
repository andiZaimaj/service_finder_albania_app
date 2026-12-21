import React from "react";
import { Stack } from "expo-router";
import { Colors } from "@/constants/colors";

/** Only admins get here: the root layout guards this whole folder. */
export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.cream },
        animation: "slide_from_right",
      }}
    />
  );
}
