import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Input } from "../../components/ui";
import { MultiSelect } from "./MultiSelect";
import type { UserInput, Run } from "../../types";
import { useAppStore } from "../../stores/appStore";
import { inputService, runService } from "../../services";
import { useNavigate } from "react-router-dom";

interface InputFormProps {
  onRunStart?: (run: Run) => void;
  initialData?: Partial<UserInput>;
  editMode?: boolean;
}

export const InputForm = ({ onRunStart, initialData, editMode = false }: InputFormProps) => {
  const navigate = useNavigate();
  const { setCurrentInput, addRun, addToast, setIsLoading } = useAppStore();
  const [formData, setFormData] = useState<Partial<UserInput>>({
    productName: initialData?.productName || "",
    description: initialData?.description || "",
    objectives: initialData?.objectives || "",
    strategies: initialData?.strategies || "",
    principles: initialData?.principles || "",
    constraints: initialData?.constraints || "",
    regions: initialData?.regions || [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.productName) newErrors.productName = "Ürün/hizmet adı gereklidir";
    if (!formData.description) newErrors.description = "Açıklama gereklidir";
    if (!formData.regions || formData.regions.length === 0) newErrors.regions = "En az bir bölge seçin";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    setIsLoading(true);

    try {
      const inputResponse = await inputService.create({
        productName: formData.productName!,
        description: formData.description!,
        objectives: formData.objectives || "",
        strategies: formData.strategies || "",
        principles: formData.principles || "",
        constraints: formData.constraints || "",
        regions: formData.regions!,
      });

      if (!inputResponse.success || !inputResponse.data) {
        throw new Error(inputResponse.error || "Giriş kaydedilemedi");
      }

      const inputId = inputResponse.data.id;
      setCurrentInput(inputResponse.data);

      const runResponse = await runService.create(inputId);
      if (!runResponse.success || !runResponse.data) {
        throw new Error(runResponse.error || "Run oluşturulamadı");
      }

      const run = runResponse.data;
      addRun(run);
      addToast({
        type: "success",
        title: "Başarılı",
        message: "Yeni bir run oluşturuldu. Arama başlıyor...",
      });

      onRunStart?.(run);
      navigate(`/runs/${run.id}`);
    } catch (error: any) {
      console.error("Form submit error:", error);
      addToast({
        type: "error",
        title: "Hata",
        message: error.message || "Bir hata oluştu",
      });
    } finally {
      setIsSubmitting(false);
      setIsLoading(false);
    }
  };

  const updateField = (field: keyof UserInput, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="bg-white rounded-xl shadow-sm border border-surface-200 p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-xl font-semibold text-surface-900 mb-4">
          Ürün ve Hizmet Bilgileri
        </h2>
        <div className="space-y-4">
          <Input
            label="Ürün / Hizmet Adı"
            placeholder="Örn: E-ticaret paket çözümleri, CRM yazılımı..."
            value={formData.productName}
            onChange={(v) => updateField("productName", v)}
            error={errors.productName}
            required
          />
          <Input
            label="Ürün / Hizmet Açıklaması"
            placeholder="Ürününüz veya hizmetiniz hakkında detaylı açıklama..."
            value={formData.description}
            onChange={(v) => updateField("description", v)}
            error={errors.description}
            required
            as="textarea"
            rows={4}
          />
        </div>
      </motion.div>

      <motion.div
        className="bg-white rounded-xl shadow-sm border border-surface-200 p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-xl font-semibold text-surface-900 mb-4">
          İş Stratejileri ve Kısıtlamalar
        </h2>
        <div className="space-y-4">
          <Input
            label="İşletme Hedefleri"
            placeholder="Hangi pazarlara ulaşmak istiyorsunuz? Hangi hedefleri belirlediniz?"
            value={formData.objectives}
            onChange={(v) => updateField("objectives", v)}
            as="textarea"
            rows={3}
            hint="Müşteri segmentleri, gelir hedefleri, pazar payı hedefleri vb."
          />
          <Input
            label="Stratejiler"
            placeholder="Hangi stratejileri izliyorsunuz?"
            value={formData.strategies}
            onChange={(v) => updateField("strategies", v)}
            as="textarea"
            rows={3}
            hint="Satış kanalları, partnerlik stratejileri, pazarlama yaklaşımları vb."
          />
          <Input
            label="İlkeler"
            placeholder="Hangi ilkeler doğrultusunda hareket ediyorsunuz?"
            value={formData.principles}
            onChange={(v) => updateField("principles", v)}
            as="textarea"
            rows={3}
            hint="Etik kurallar, müşteri ilişkileri ilkeleri vb."
          />
          <Input
            label="Kısıtlamalar"
            placeholder="Hangi kısıtlamalar var?"
            value={formData.constraints}
            onChange={(v) => updateField("constraints", v)}
            as="textarea"
            rows={3}
            hint="Bütçe sınırları, zaman kısıtlamaları, yasal sınırlamalar vb."
          />
        </div>
      </motion.div>

      <motion.div
        className="bg-white rounded-xl shadow-sm border border-surface-200 p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-xl font-semibold text-surface-900 mb-4">
          İş Geliştirme Bölgeleri
        </h2>
        <MultiSelect
          label="Türkiye'deki bölgeler"
          placeholder="İl seçin..."
          value={formData.regions || []}
          onChange={(v) => updateField("regions", v)}
          error={errors.regions}
          maxDisplay={5}
        />
      </motion.div>

      <motion.div
        className="flex justify-end gap-3 pt-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/")}
        >
          İptal
        </Button>
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Aranıyor..." : "Run Başlat"}
        </Button>
      </motion.div>
    </motion.form>
  );
};