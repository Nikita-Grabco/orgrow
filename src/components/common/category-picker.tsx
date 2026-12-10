import { CategoryIcon } from "@/components/common/category-icon";
import { useState } from "react";

import { Chip } from "@/components/common/chip";
import { Input } from "@/components/ui/input";
import { CATEGORIES, CATEGORY_IDS, MAX_CUSTOM_CATEGORY } from "@/config/categories";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types/planner";
import { t } from "@/lib/i18n";

/** Color que usa una categoría escrita a mano (el de "Personal"). */
export const CUSTOM_CATEGORY_COLOR: CategoryId = "personal";

export interface CategoryValue {
  category: CategoryId;
  /** Texto libre; vacío o `undefined` = se usa una de las categorías fijas. */
  customCategory: string | undefined;
}

interface CategoryPickerProps {
  value: CategoryValue;
  onChange: (next: CategoryValue) => void;
}

/** Las categorías de siempre más "Otro", que deja escribir la que quieras (deporte, estudios…). */
export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  // `other` es el modo "Otro"; sigue activo mientras se escribe aunque el texto esté vacío.
  const [other, setOther] = useState(value.customCategory !== undefined);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {CATEGORY_IDS.map((id) => (
          <Chip
            key={id}
            selected={!other && value.category === id}
            onClick={() => {
              setOther(false);
              onChange({ category: id, customCategory: undefined });
            }}
          >
            <CategoryIcon id={id} />
            {CATEGORIES[id].label}
          </Chip>
        ))}
        <Chip
          selected={other}
          onClick={() => {
            setOther(true);
            onChange({
              category: CUSTOM_CATEGORY_COLOR,
              customCategory: value.customCategory ?? "",
            });
          }}
        >
          {t("Otro")}
        </Chip>
      </div>

      {other && (
        <Input
          autoFocus
          value={value.customCategory ?? ""}
          onChange={(event) =>
            onChange({ category: CUSTOM_CATEGORY_COLOR, customCategory: event.target.value })
          }
          placeholder={t("Escribe la categoría (deporte, estudios…)")}
          aria-label={t("Categoría personalizada")}
          maxLength={MAX_CUSTOM_CATEGORY}
          className="h-10 rounded-xl"
        />
      )}
    </div>
  );
}

/** Texto limpio para guardar; `undefined` si no hay (se vuelve a la categoría fija). */
export function cleanCustomCategory(value: string | undefined): string | undefined {
  return value?.trim() || undefined;
}
