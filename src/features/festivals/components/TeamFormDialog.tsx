import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil } from "lucide-react-native";
import { Dialog, Input, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useFestivals, useClassifications } from "../hooks/festivals.hooks";
import { IFestivalFamily } from "../types/festivals.types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; festivalId: number; classificationId: number }) => void;
  editing?: IFestivalFamily | null;
  loading?: boolean;
}

export function TeamFormDialog({ open, onClose, onSubmit, editing, loading }: Props) {
  const { t } = useTranslation();
  const { data: festivals } = useFestivals();
  const { data: classifications } = useClassifications();

  const [name, setName] = useState("");
  const [festivalId, setFestivalId] = useState<number | null>(null);
  const [classificationId, setClassificationId] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      setName(editing?.festivalFamilyName ?? "");
      setFestivalId(editing?.churchFestivalId ?? null);
      setClassificationId(editing?.classificationId ?? null);
    }
  }, [open, editing]);

  const valid = name.trim() && festivalId && classificationId;

  return (
    <Dialog
      open={open} onClose={onClose}
      title={editing ? t("teams.edit") : t("teams.add")}
      icon={editing ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <Input label={t("teams.name")} placeholder={t("teams.namePlaceholder")} value={name} onChangeText={setName} />

        {/* اختيار المهرجان */}
        <View>
          <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
            {t("teams.festival")}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {festivals?.map((f) => {
              const sel = festivalId === f.churchFestivalId;
              return (
                <Pressable
                  key={f.churchFestivalId}
                  onPress={() => setFestivalId(f.churchFestivalId)}
                  className="mr-2 rounded-full px-4 py-2"
                  style={{ backgroundColor: sel ? COLORS.primary : "rgba(26,26,110,0.06)" }}
                >
                  <Text className="text-sm font-medium" style={{ color: sel ? "#fff" : COLORS.primary }}>
                    {f.churchFestivalName}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* اختيار التصنيف */}
        <View>
          <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
            {t("teams.classification")}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {classifications?.map((c) => {
              const sel = classificationId === c.classificationFestivalFamilyId;
              return (
                <Pressable
                  key={c.classificationFestivalFamilyId}
                  onPress={() => setClassificationId(c.classificationFestivalFamilyId)}
                  className="mr-2 rounded-full px-4 py-2"
                  style={{ backgroundColor: sel ? COLORS.gold : "rgba(196,148,61,0.1)" }}
                >
                  <Text className="text-sm font-medium" style={{ color: sel ? "#fff" : COLORS.gold }}>
                    {c.classificationName}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <Button
          label={editing ? t("common.save") : t("teams.add")}
          onPress={() => valid && onSubmit({ name: name.trim(), festivalId: festivalId!, classificationId: classificationId! })}
          loading={loading}
          disabled={!valid}
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}