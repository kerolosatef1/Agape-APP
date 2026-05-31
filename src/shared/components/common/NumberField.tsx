import React from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Input } from "../ui/Input";

interface Props<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  icon?: React.ReactNode;
}

// حقل رقمي متكامل مع react-hook-form (يحوّل النص لرقم تلقائي)
export function NumberField<T extends FieldValues>({
  control, name, label, placeholder, icon,
}: Props<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <Input
          label={label}
          placeholder={placeholder}
          icon={icon}
          keyboardType="numeric"
          value={value === 0 || value === undefined ? "" : String(value)}
          onChangeText={(text) => {
            const num = text === "" ? 0 : Number(text.replace(/[^0-9]/g, ""));
            onChange(isNaN(num) ? 0 : num);
          }}
          error={error?.message}
        />
      )}
    />
  );
}