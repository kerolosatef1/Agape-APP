import React from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMembers } from "../hooks/useMembers";
import { IMember } from "../types/members.types";

function MemberCard({ member }: { member: IMember }) {
  return (
    <TouchableOpacity
      style={{
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 20,
        marginBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 1,
      }}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: "#f0e6d2",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "600", color: "#C28A2E" }}>
          {member.name?.charAt(0)?.toUpperCase() || "?"}
        </Text>
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: "#1a1a1a" }}>
          {member.name}
        </Text>
        {member.email && (
          <Text style={{ fontSize: 13, color: "#888", marginTop: 2 }}>{member.email}</Text>
        )}
      </View>
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: member.isActive ? "#4CAF50" : "#ccc",
        }}
      />
    </TouchableOpacity>
  );
}

export function MembersScreen() {
  const { data: members, isLoading, isError, error, refetch, isRefetching } = useMembers();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#C28A2E" />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24 }}>
        <Ionicons name="alert-circle-outline" size={48} color="#e53e3e" />
        <Text style={{ fontSize: 16, color: "#e53e3e", marginTop: 12, textAlign: "center" }}>
          {(error as any)?.message || "Failed to load members"}
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          style={{
            marginTop: 16,
            backgroundColor: "#C28A2E",
            paddingHorizontal: 24,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f8f8" }}>
      <FlatList
        data={members}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MemberCard member={item} />}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#C28A2E" />
        }
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Ionicons name="people-outline" size={48} color="#ccc" />
            <Text style={{ fontSize: 16, color: "#888", marginTop: 12 }}>No members yet</Text>
          </View>
        }
      />
    </View>
  );
}
