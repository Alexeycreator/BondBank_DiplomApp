import React, { useState, useEffect, useRef } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import styles from "./CreatePortfolioModal.module.css";
import { PortfolioType } from "../../../../entities/portfolio/model/types";
import {
  PORTFOLIO_OPTIONS,
  PORTFOLIO_TYPES,
} from "../../../../entities/portfolio/model/portfolio-options";
import { ApiRequestError } from "../../../../shared/api/client";

interface CreatePortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (newPortfolio: {
    name: string;
    description: string;
    type: PortfolioType;
  }) => Promise<void>;
  existingNames: string[];
}

export const CreatePortfolioModal: React.FC<CreatePortfolioModalProps> = ({
  isOpen,
  onClose,
  onCreate,
  existingNames,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<PortfolioType>("conservative");
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);

  const [nameError, setNameError] = useState<string | null>(null);
  const [descError, setDescError] = useState<string | null>(null);

  const [shakeFields, setShakeFields] = useState<{
    name?: boolean;
    description?: boolean;
  }>({});

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName("");
      setDescription("");
      setType("conservative");
      setError("");
      setServerError(null);
      setNameError(null);
      setDescError(null);
      setShakeFields({});
    }
  }, [isOpen]);

  const triggerShake = (field: "name" | "description") => {
    setShakeFields((prev) => ({ ...prev, [field]: true }));
    setTimeout(() => {
      setShakeFields((prev) => ({ ...prev, [field]: false }));
    }, 500);
  };

  const validateName = (val: string) => {
    if (!val.trim()) return "Введите название портфеля";
    if (val.trim().length < 3)
      return "Название должно содержать минимум 3 символа";
    if (val.length > 50)
      return `Название не должно превышать 50 символов (вы ввели ${val.length})`;
    const exists = existingNames.find(
      (n) => n.toLowerCase() === val.trim().toLowerCase(),
    );
    if (exists) return "Портфель с таким названием уже существует";
    return null;
  };

  const validateDescription = (val: string) => {
    if (val.length > 200)
      return `Описание не должно превышать 200 символов (вы ввели ${val.length})`;
    return null;
  };

  const handleCreate = async () => {
    setError("");
    setServerError(null);
    setNameError(null);
    setDescError(null);

    const nError = validateName(name);
    const dError = validateDescription(description);

    let hasError = false;

    if (nError) {
      setNameError(nError);
      setError(nError);
      triggerShake("name");
      hasError = true;
    }
    if (dError) {
      setDescError(dError);
      setError(dError);
      triggerShake("description");
      hasError = true;
    }

    if (hasError) return;

    try {
      await onCreate({
        name: name.trim(),
        description: description.trim(),
        type,
      });
    } catch (err: any) {
      const message =
        err instanceof ApiRequestError
          ? err.serverMessage || err.message
          : err.message || "Ошибка при создании портфеля";
      setServerError(message);
      setError(message);
      triggerShake("name");
    }
  };

  return (
    <Modal
      show={isOpen}
      onHide={onClose}
      centered
      contentClassName={styles.modalContent}
      className={styles.modalDialog}
    >
      <Modal.Header
        closeButton
        closeVariant="white"
        style={{ borderBottomColor: "#2d3b5e" }}
      >
        <Modal.Title>➕ Создать портфель</Modal.Title>
      </Modal.Header>

      <Modal.Body className={styles.modalBody}>
        {serverError && <Alert variant="danger">{serverError}</Alert>}
        {error && !serverError && <Alert variant="danger">{error}</Alert>}

        <Form>
          <Form.Group
            className={`mb-3 ${shakeFields.name ? styles.shake : ""}`}
          >
            <Form.Label>
              Название портфеля <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              ref={nameInputRef}
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError(null);
              }}
              placeholder="Например: Мой инвестиционный портфель"
              autoFocus
              // Добавляем класс ошибки, если она есть
              className={`${styles.inputField} ${nameError ? styles.inputError : ""}`}
            />
            {nameError && <div className={styles.fieldError}>{nameError}</div>}
          </Form.Group>

          <Form.Group
            className={`mb-3 ${shakeFields.description ? styles.shake : ""}`}
          >
            <Form.Label>
              Описание{" "}
              <span className="text-muted fw-normal">(необязательно)</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (descError) setDescError(null);
              }}
              placeholder="Например: Долгосрочные вложения в облигации крупных компаний"
              // Добавляем класс ошибки, если она есть
              className={`${styles.inputField} ${descError ? styles.inputError : ""}`}
            />
            {descError && <div className={styles.fieldError}>{descError}</div>}
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Тип портфеля</Form.Label>
            <div className="d-flex flex-column gap-2">
              {PORTFOLIO_TYPES.map((t) => {
                const info = PORTFOLIO_OPTIONS[t];
                return (
                  <div
                    key={t}
                    className={`${styles.typeCard} ${type === t ? styles.typeCardActive : ""}`}
                    onClick={() => setType(t)}
                  >
                    <Form.Check
                      type="radio"
                      id={`type-${t}`}
                      name="portfolioType"
                      checked={type === t}
                      onChange={() => setType(t)}
                      label={
                        <div>
                          <div className="fw-bold">
                            {info.icon} {info.title}
                          </div>
                          <div className={`small ${styles.textMuted}`}>
                            {info.description}
                          </div>
                          <div className={`small ${styles.textInfo} mt-1`}>
                            До {info.maxBonds} шт.
                          </div>
                        </div>
                      }
                    />
                  </div>
                );
              })}
            </div>
          </Form.Group>
        </Form>
      </Modal.Body>

      <Modal.Footer style={{ borderTopColor: "#2d3b5e" }}>
        <Button variant="outline-secondary" onClick={onClose}>
          Отмена
        </Button>
        <Button
          variant="info"
          onClick={handleCreate}
          className="text-dark fw-bold"
        >
          Создать
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
