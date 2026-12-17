import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import { FloatingField } from "../../../shared/ui/floating-field";
import styles from "../ProfilePage.module.css";

interface PersonalFormData {
  lastName: string;
  firstName: string;
  middleName: string;
  email: string;
  phone: string;
}

interface ProfilePersonalFieldsProps {
  formData: PersonalFormData;
  setFormData: Dispatch<SetStateAction<PersonalFormData>>;
  errors: Record<string, string>;
  setErrors: Dispatch<SetStateAction<Record<string, string>>>;
  isEditing: boolean;
  onPhoneChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function ProfilePersonalFields({
  formData,
  setFormData,
  errors,
  setErrors,
  isEditing,
  onPhoneChange,
}: ProfilePersonalFieldsProps) {
  return (
    <>
      <div className={styles.formRow}>
        <FloatingField
          id="lastName"
          label="Фамилия"
          requiredMark
          value={formData.lastName}
          disabled={!isEditing}
          error={errors.lastName}
          onChange={(e) => {
            setFormData({ ...formData, lastName: e.target.value });
            if (errors.lastName) setErrors({ ...errors, lastName: "" });
          }}
        />
        <FloatingField
          id="firstName"
          label="Имя"
          requiredMark
          value={formData.firstName}
          disabled={!isEditing}
          error={errors.firstName}
          onChange={(e) => {
            setFormData({ ...formData, firstName: e.target.value });
            if (errors.firstName) setErrors({ ...errors, firstName: "" });
          }}
        />
        <FloatingField
          id="middleName"
          label="Отчество"
          value={formData.middleName}
          disabled={!isEditing}
          onChange={(e) =>
            setFormData({ ...formData, middleName: e.target.value })
          }
        />
      </div>
      <div className={styles.formRow}>
        <FloatingField
          id="email"
          label="Email"
          type="email"
          value={formData.email}
          disabled
        />
        <FloatingField
          id="phone"
          label="Телефон"
          requiredMark
          type="tel"
          value={formData.phone}
          disabled={!isEditing}
          error={errors.phone}
          onChange={onPhoneChange}
        />
      </div>
    </>
  );
}