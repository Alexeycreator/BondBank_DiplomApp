import type { Dispatch, SetStateAction } from "react";
import { Accordion } from "react-bootstrap";
import { FloatingField } from "../../../shared/ui/floating-field";
import styles from "../ProfilePage.module.css";

export interface ProfileDocFormData {
  inn: string;
  passportSeries: string;
  passportNumber: string;
  passportIssuedBy: string;
  passportIssueDate: string;
  passportDepartmentCode: string;
  passportGender: string;
  passportDateOfBirth: string;
  passportPlaceOfBirth: string;
  snilsNumber: string;
  snilsRegistrationDate: string;
}

interface ProfileDocumentFieldsProps {
  docData: ProfileDocFormData;
  setDocData: Dispatch<SetStateAction<ProfileDocFormData>>;
  errors: Record<string, string>;
  setErrors: Dispatch<SetStateAction<Record<string, string>>>;
  isEditing: boolean;
  activeAccordion: string | null;
  onAccordionSelect: (key: string | null) => void;
}

export function ProfileDocumentFields({
  docData,
  setDocData,
  errors,
  setErrors,
  isEditing,
  activeAccordion,
  onAccordionSelect,
}: ProfileDocumentFieldsProps) {
  return (
    <Accordion
      activeKey={activeAccordion}
      onSelect={(key) => onAccordionSelect(key as string | null)}
      className={styles.darkAccordion}
    >
      <Accordion.Item eventKey="0">
        <Accordion.Header>ИНН</Accordion.Header>
        <Accordion.Body>
          <FloatingField
            id="innDoc"
            label="Номер ИНН"
            requiredMark
            value={docData.inn}
            disabled={!isEditing}
            error={errors.inn}
            onChange={(e) => {
              setDocData({ ...docData, inn: e.target.value });
              if (errors.inn) setErrors({ ...errors, inn: "" });
            }}
          />
        </Accordion.Body>
      </Accordion.Item>

      <Accordion.Item eventKey="1">
        <Accordion.Header>Паспорт</Accordion.Header>
        <Accordion.Body>
          <div className={styles.formRow}>
            <FloatingField
              id="passportSeries"
              label="Серия"
              requiredMark
              value={docData.passportSeries}
              disabled={!isEditing}
              error={errors.passportSeries}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 4);
                setDocData({ ...docData, passportSeries: val });
                if (errors.passportSeries)
                  setErrors({ ...errors, passportSeries: "" });
              }}
            />
            <FloatingField
              id="passportNumber"
              label="Номер"
              requiredMark
              value={docData.passportNumber}
              disabled={!isEditing}
              error={errors.passportNumber}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                setDocData({ ...docData, passportNumber: val });
                if (errors.passportNumber)
                  setErrors({ ...errors, passportNumber: "" });
              }}
            />
          </div>
          <FloatingField
            id="passportIssuedBy"
            label="Кем выдан"
            requiredMark
            value={docData.passportIssuedBy}
            disabled={!isEditing}
            error={errors.passportIssuedBy}
            onChange={(e) => {
              setDocData({ ...docData, passportIssuedBy: e.target.value });
              if (errors.passportIssuedBy)
                setErrors({ ...errors, passportIssuedBy: "" });
            }}
          />
          <div className={styles.formRow}>
            <FloatingField
              id="passportIssueDate"
              label="Дата выдачи"
              requiredMark
              type="date"
              value={docData.passportIssueDate}
              disabled={!isEditing}
              error={errors.passportIssueDate}
              onChange={(e) => {
                setDocData({ ...docData, passportIssueDate: e.target.value });
                if (errors.passportIssueDate)
                  setErrors({ ...errors, passportIssueDate: "" });
              }}
            />
            <FloatingField
              id="passportDepartmentCode"
              label="Код подразделения"
              requiredMark
              value={docData.passportDepartmentCode}
              disabled={!isEditing}
              error={errors.passportDepartmentCode}
              onChange={(e) => {
                setDocData({
                  ...docData,
                  passportDepartmentCode: e.target.value,
                });
                if (errors.passportDepartmentCode)
                  setErrors({ ...errors, passportDepartmentCode: "" });
              }}
            />
          </div>
          <div className={styles.formRow}>
            <FloatingField
              id="passportGender"
              as="select"
              label="Пол"
              requiredMark
              value={docData.passportGender}
              disabled={!isEditing}
              error={errors.passportGender}
              onChange={(e) => {
                setDocData({ ...docData, passportGender: e.target.value });
                if (errors.passportGender)
                  setErrors({ ...errors, passportGender: "" });
              }}
            >
              <option value="">Выберите пол</option>
              <option value="Male">Мужской</option>
              <option value="Female">Женский</option>
            </FloatingField>
            <FloatingField
              id="passportDateOfBirth"
              label="Дата рождения"
              requiredMark
              type="date"
              value={docData.passportDateOfBirth}
              disabled={!isEditing}
              error={errors.passportDateOfBirth}
              onChange={(e) => {
                setDocData({
                  ...docData,
                  passportDateOfBirth: e.target.value,
                });
                if (errors.passportDateOfBirth)
                  setErrors({ ...errors, passportDateOfBirth: "" });
              }}
            />
          </div>
          <FloatingField
            id="passportPlaceOfBirth"
            label="Место рождения"
            requiredMark
            value={docData.passportPlaceOfBirth}
            disabled={!isEditing}
            error={errors.passportPlaceOfBirth}
            onChange={(e) => {
              setDocData({ ...docData, passportPlaceOfBirth: e.target.value });
              if (errors.passportPlaceOfBirth)
                setErrors({ ...errors, passportPlaceOfBirth: "" });
            }}
          />
        </Accordion.Body>
      </Accordion.Item>

      <Accordion.Item eventKey="2">
        <Accordion.Header>СНИЛС</Accordion.Header>
        <Accordion.Body>
          <FloatingField
            id="snilsNumber"
            label="Номер СНИЛС"
            requiredMark
            value={docData.snilsNumber}
            disabled={!isEditing}
            error={errors.snilsNumber}
            onChange={(e) => {
              setDocData({ ...docData, snilsNumber: e.target.value });
              if (errors.snilsNumber)
                setErrors({ ...errors, snilsNumber: "" });
            }}
          />
          <FloatingField
            id="snilsRegistrationDate"
            label="Дата регистрации"
            type="date"
            value={docData.snilsRegistrationDate}
            disabled={!isEditing}
            error={errors.snilsRegistrationDate}
            onChange={(e) => {
              setDocData({
                ...docData,
                snilsRegistrationDate: e.target.value,
              });
              if (errors.snilsRegistrationDate)
                setErrors({ ...errors, snilsRegistrationDate: "" });
            }}
          />
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}