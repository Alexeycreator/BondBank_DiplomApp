import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../shared/auth/AuthContext";
import { Tabs, Tab, Form, Button, Spinner } from "react-bootstrap";
import styles from "./ProfilePage.module.css";
import { useToast } from "../../shared/notifications/ToastContext";
import { usersApi } from "../../entities/user/api/usersApi";
import {
  getPassportById,
  getSnilsById,
} from "../../entities/user/api/securityDataApi";
import keycloak from "../../keycloak";
import { ProfilePersonalFields } from "./ui/ProfilePersonalFields";
import { ProfileDocumentFields } from "./ui/ProfileDocumentFields";

// Форматирование телефона
const formatPhoneNumber = (value: string): string => {
  let digits = value.replace(/\D/g, "");
  if (!digits) return "";

  let prefix = "";
  if (digits[0] === "7" || digits[0] === "8") {
    prefix = digits[0];
    digits = digits.slice(1);
  } else {
    prefix = "+7";
  }

  digits = digits.slice(0, 10);
  let formatted = prefix;

  if (digits.length > 0) formatted += ` (${digits.slice(0, 3)}`;
  if (digits.length > 3) formatted += `) ${digits.slice(3, 6)}`;
  if (digits.length > 6) formatted += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) formatted += `-${digits.slice(8, 10)}`;

  return formatted;
};

const isValidPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 11;
};

const isValidInn = (inn: string) => {
  const digits = inn.replace(/\D/g, "");
  return digits.length === 10 || digits.length === 12;
};

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const isMountedRef = useRef(true);
  const showToastRef = useRef(showToast);

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Аккордеон
  const [activeAccordion, setActiveAccordion] = useState<string | null>("0");

  // Данные формы личных данных
  const [formData, setFormData] = useState({
    lastName: "",
    firstName: "",
    middleName: "",
    email: "",
    phone: "",
  });

  // Данные документов
  const [docData, setDocData] = useState({
    inn: "",
    passportSeries: "",
    passportNumber: "",
    passportIssuedBy: "",
    passportIssueDate: "",
    passportDepartmentCode: "",
    passportGender: "",
    passportDateOfBirth: "",
    passportPlaceOfBirth: "",
    snilsNumber: "",
    snilsRegistrationDate: "",
  });

  useEffect(() => {
    isMountedRef.current = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await usersApi.getMyProfile();

        if (!isMountedRef.current) return;

        setFormData({
          lastName: data.secondName || "",
          firstName: data.firstName || "",
          middleName: data.surName || "",
          email: data.emailAddress || "",
          phone: data.phoneNumber ? formatPhoneNumber(data.phoneNumber) : "",
        });

        const [passportResult, snilsResult] = await Promise.allSettled([
          data.passportId !== null
            ? getPassportById(data.passportId)
            : Promise.resolve(null),
          data.snilsId !== null
            ? getSnilsById(data.snilsId)
            : Promise.resolve(null),
        ]);

        if (!isMountedRef.current) return;

        const passport =
          passportResult.status === "fulfilled" ? passportResult.value : null;
        const snils =
          snilsResult.status === "fulfilled" ? snilsResult.value : null;

        if (
          passportResult.status === "rejected" ||
          snilsResult.status === "rejected"
        ) {
          showToastRef.current(
            "Предупреждение",
            "Не удалось загрузить данные документов профиля",
            "warning",
          );
        }

        setDocData({
          inn: data.tin || "",
          passportSeries: passport
            ? String(passport.series).padStart(4, "0")
            : "",
          passportNumber: passport
            ? String(passport.number).padStart(6, "0")
            : "",
          passportIssuedBy: passport?.issuedBy || "",
          passportIssueDate: passport?.dateOfIssue || "",
          passportDepartmentCode: passport?.departmentCode || "",
          passportGender:
            passport?.gender != null ? String(passport.gender) : "",
          passportDateOfBirth: passport?.dateOfBirth || "",
          passportPlaceOfBirth: passport?.placeOfBirth || "",
          snilsNumber: snils?.number || "",
          snilsRegistrationDate: snils?.registrationDate || "",
        });
      } catch (error: unknown) {
        if (!isMountedRef.current) return;
        showToastRef.current(
          "Ошибка",
          "Не удалось загрузить данные профиля",
          "danger",
        );
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData({ ...formData, phone: formatted });
    if (errors.phone) setErrors({ ...errors, phone: "" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Личные данные
    if (!formData.lastName.trim()) newErrors.lastName = "Введите фамилию";
    if (!formData.firstName.trim()) newErrors.firstName = "Введите имя";
    if (!formData.phone.trim()) {
      newErrors.phone = "Введите телефон";
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = "Телефон должен содержать 11 цифр";
    }

    // ИНН
    if (docData.inn && !isValidInn(docData.inn)) {
      newErrors.inn = "ИНН должен содержать 10 или 12 цифр";
    }

    // Паспорт
    if (!docData.passportSeries.trim()) {
      newErrors.passportSeries = "Введите серию паспорта";
    } else if (docData.passportSeries.length !== 4) {
      newErrors.passportSeries = "Серия должна содержать 4 цифры";
    }

    if (!docData.passportNumber.trim()) {
      newErrors.passportNumber = "Введите номер паспорта";
    } else if (docData.passportNumber.length !== 6) {
      newErrors.passportNumber = "Номер должен содержать 6 цифр";
    }

    if (!docData.passportIssuedBy.trim()) {
      newErrors.passportIssuedBy = "Введите кем выдан";
    }
    if (!docData.passportIssueDate) {
      newErrors.passportIssueDate = "Введите дату выдачи";
    }
    if (!docData.passportDepartmentCode.trim()) {
      newErrors.passportDepartmentCode = "Введите код подразделения";
    }
    if (!docData.passportGender) {
      newErrors.passportGender = "Выберите пол";
    }
    if (!docData.passportDateOfBirth) {
      newErrors.passportDateOfBirth = "Введите дату рождения";
    }
    if (!docData.passportPlaceOfBirth.trim()) {
      newErrors.passportPlaceOfBirth = "Введите место рождения";
    }

    // СНИЛС
    if (!docData.snilsNumber.trim()) {
      newErrors.snilsNumber = "Введите номер СНИЛС";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      if (newErrors.inn) setActiveAccordion("0");
      else if (
        newErrors.passportSeries ||
        newErrors.passportNumber ||
        newErrors.passportIssuedBy ||
        newErrors.passportIssueDate ||
        newErrors.passportDepartmentCode ||
        newErrors.passportGender ||
        newErrors.passportDateOfBirth ||
        newErrors.passportPlaceOfBirth
      )
        setActiveAccordion("1");
      else if (newErrors.snilsNumber) setActiveAccordion("2");

      setTimeout(() => {
        const firstErrorElement = document.querySelector(
          `.${styles.inputError}`,
        );
        if (firstErrorElement) {
          firstErrorElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }, 100);

      showToast("Ошибка", "Проверьте правильность заполнения полей", "danger");
      return false;
    }

    return true;
  };

  const handleSaveProfile = () => {
    if (!validateForm()) return;
    showToast("Успех", "Данные профиля сохранены (локально)", "success");
    setIsEditing(false);
  };

  // Обработчик смены пароля через Keycloak
  const handleChangePassword = () => {
    keycloak.login({
      action: "UPDATE_PASSWORD",
      redirectUri: window.location.href, // Вернуться на эту же страницу
    });
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "50vh",
          color: "white",
        }}
      >
        <Spinner animation="border" variant="info" />
        <span style={{ marginLeft: "16px" }}>Загрузка профиля...</span>
      </div>
    );
  }

  const initials =
    `${formData.lastName.charAt(0)}${formData.firstName.charAt(0)}`.toUpperCase() ||
    "??";

  return (
    <div className={styles.profilePage}>
      <div className={styles.profileHeader}>
        <div className={styles.avatar}>{initials}</div>
        <div className={styles.userInfo}>
          <h1 className={styles.userName}>
            {formData.lastName} {formData.firstName} {formData.middleName}
          </h1>
          <span className={styles.userRole}>👤 Пользователь</span>
        </div>
        <Button
          variant="outline-danger"
          className={styles.logoutButton}
          onClick={logout}
        >
          Выйти
        </Button>
      </div>

      <Tabs
        defaultActiveKey="personal"
        id="profile-tabs"
        className="custom-tabs mb-4"
        fill
      >
        <Tab eventKey="personal" title="👤 Личные данные">
          <div className="pt-3">
            <div className={styles.formContainer}>
              <Form>
                <ProfilePersonalFields
                  formData={formData}
                  setFormData={setFormData}
                  errors={errors}
                  setErrors={setErrors}
                  isEditing={isEditing}
                  onPhoneChange={handlePhoneChange}
                />

                <div className={styles.formActionsRight}>
                  {/* Кнопка смены пароля всегда доступна */}
                  <Button
                    variant="outline-info"
                    onClick={handleChangePassword}
                    className="me-2"
                  >
                    Сменить пароль
                  </Button>

                  {!isEditing ? (
                    <Button
                      variant="info"
                      onClick={() => setIsEditing(true)}
                      className="text-dark fw-bold"
                    >
                      Изменить
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="outline-secondary"
                        onClick={handleCancelEdit}
                        className="me-2"
                      >
                        Отмена
                      </Button>
                      <Button
                        variant="info"
                        onClick={handleSaveProfile}
                        className="text-dark fw-bold"
                      >
                        Сохранить
                      </Button>
                    </>
                  )}
                </div>
              </Form>
            </div>
          </div>
        </Tab>

        <Tab eventKey="documents" title="📄 Документы">
          <div className="pt-3">
            <div className={styles.formContainer}>
              <ProfileDocumentFields
                docData={docData}
                setDocData={setDocData}
                errors={errors}
                setErrors={setErrors}
                isEditing={isEditing}
                activeAccordion={activeAccordion}
                onAccordionSelect={setActiveAccordion}
              />

              <div className={styles.formActionsRight}>
                {!isEditing ? (
                  <Button
                    variant="info"
                    onClick={() => setIsEditing(true)}
                    className="text-dark fw-bold"
                  >
                    Изменить
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline-secondary"
                      onClick={handleCancelEdit}
                      className="me-2"
                    >
                      Отмена
                    </Button>
                    <Button
                      variant="info"
                      onClick={handleSaveProfile}
                      className="text-dark fw-bold"
                    >
                      Сохранить
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </Tab>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
