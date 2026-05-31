import React from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Pencil, Trash2, Heart } from "lucide-react-native";
import { Card, CardContent } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { usePermissions } from "@/shared/permissions";
import { IChild } from "../types/children.types";
import { IClass } from "@/features/classes/types/classes.types";

interface ChildCardProps {
  child: IChild;
  classes: IClass[];
  onEdit: (c: IChild) => void;
  onDelete: (c: IChild) => void;
}

export function ChildCard({ child, classes, onEdit, onDelete }: ChildCardProps) {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const canManage = can("CHILDREN_MANAGE");
  const classLabel = classes.find((c) => c.classId === child.classId)?.className || "—";

  // أول حرف للـ avatar
  const initial = child.chiledName.charAt(0).toUpperCase();
  const avatarColor = child.gender ? COLORS.primary : COLORS.burgundy;

  return (
    <Card className="mb-3">
      <CardContent>
        <View className="flex-row items-start gap-3">
          {/* Avatar */}
          <View
            className="h-12 w-12 items-center justify-center rounded-full"
            style={{ backgroundColor: avatarColor }}
          >
            <Text className="text-lg font-bold text-white">{initial}</Text>
          </View>

          {/* Info */}
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                {child.chiledName}
              </Text>
              {child.typeNeedy && <Heart size={14} color={COLORS.burgundy} fill={COLORS.burgundy} />}
            </View>
            <Text className="mt-0.5 text-sm text-gray-500">{classLabel}</Text>
            {child.description ? (
              <Text className="mt-1 text-xs text-gray-400" numberOfLines={2}>
                {child.description}
              </Text>
            ) : null}
          </View>

          {/* Actions */}
          {canManage && (
            <View className="flex-row gap-1">
              <Pressable
                onPress={() => onEdit(child)}
                hitSlop={6}
                className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100"
              >
                <Pencil size={15} color={COLORS.textSecondary} />
              </Pressable>
              <Pressable
                onPress={() => onDelete(child)}
                hitSlop={6}
                className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100"
              >
                <Trash2 size={15} color={COLORS.burgundy} />
              </Pressable>
            </View>
          )}
        </View>
      </CardContent>
    </Card>
  );
}