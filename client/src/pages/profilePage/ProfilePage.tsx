import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../shared/auth/AuthContext";
import { Tabs, Tab, Form, Button, Accordion, Spinner } from "react-bootstrap";
import styles from "./ProfilePage.module.css";
import { useToast } from "../../shared/notifications/ToastContext";
import { usersApi } from "../../entities/user/api/usersApi";
import {
  getPassportById,
  getSnilsById,
} from "../../entities/user/api/securityDataApi";

// Функция для форматирования телефона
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

// Валидация ИНН (10 или 12 цифр)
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

  // Данные документов (ИНН, Паспорт, СНИЛС)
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

  // Данные для смены пароля
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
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
            passport?.gender !== undefined && passport?.gender !== null
              ? String(passport.gender)
              : "",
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

    // Валидация личных данных
    if (!formData.lastName.trim()) newErrors.lastName = "Введите фамилию";
    if (!formData.firstName.trim()) newErrors.firstName = "Введите имя";
    if (!formData.phone.trim()) {
      newErrors.phone = "Введите телефон";
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = "Телефон должен содержать 11 цифр";
    }

    // Валидация ИНН
    if (docData.inn && !isValidInn(docData.inn)) {
      newErrors.inn = "ИНН должен содержать 10 или 12 цифр";
    }

    // Валидация паспорта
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

    // Валидация СНИЛС
    if (!docData.snilsNumber.trim()) {
      newErrors.snilsNumber = "Введите номер СНИЛС";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      // Находим первое поле с ошибкой и переключаем аккордеон на него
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

      // Прокручиваем к первому ошибочному полю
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

  const handleChangePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      showToast("Ошибка", "Пароли не совпадают", "danger");
      return;
    }
    if (passwords.new.length < 6) {
      showToast("Ошибка", "Пароль должен быть не менее 6 символов", "danger");
      return;
    }
    showToast(
      "Смена пароля недоступна",
      "Для этой операции ещё не подключён запрос к Keycloak.",
      "info",
    );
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
                <div className={styles.formRow}>
                  <Form.Group className="mb-3" controlId="lastName">
                    <Form.Label>
                      Фамилия <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => {
                        setFormData({ ...formData, lastName: e.target.value });
                        if (errors.lastName)
                          setErrors({ ...errors, lastName: "" });
                      }}
                      className={`${styles.darkInput} ${errors.lastName ? styles.inputError : ""}`}
                      placeholder="Иванов"
                      disabled={!isEditing}
                    />
                    {errors.lastName && (
                      <div className={styles.fieldError}>{errors.lastName}</div>
                    )}
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="firstName">
                    <Form.Label>
                      Имя <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => {
                        setFormData({ ...formData, firstName: e.target.value });
                        if (errors.firstName)
                          setErrors({ ...errors, firstName: "" });
                      }}
                      className={`${styles.darkInput} ${errors.firstName ? styles.inputError : ""}`}
                      placeholder="Иван"
                      disabled={!isEditing}
                    />
                    {errors.firstName && (
                      <div className={styles.fieldError}>
                        {errors.firstName}
                      </div>
                    )}
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="middleName">
                    <Form.Label>Отчество</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.middleName}
                      onChange={(e) =>
                        setFormData({ ...formData, middleName: e.target.value })
                      }
                      className={styles.darkInput}
                      placeholder="Иванович"
                      disabled={!isEditing}
                    />
                  </Form.Group>
                </div>
                <div className={styles.formRow}>
                  <Form.Group className="mb-3" controlId="email">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={formData.email}
                      className={styles.darkInput}
                      disabled
                    />
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="phone">
                    <Form.Label>
                      Телефон <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      className={`${styles.darkInput} ${errors.phone ? styles.inputError : ""}`}
                      placeholder="+7 (999) 123-45-67"
                      disabled={!isEditing}
                    />
                    {errors.phone && (
                      <div className={styles.fieldError}>{errors.phone}</div>
                    )}
                  </Form.Group>
                </div>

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
              </Form>
            </div>
          </div>
        </Tab>

        <Tab eventKey="documents" title="📄 Документы">
          <div className="pt-3">
            <div className={styles.formContainer}>
              {/* Используем controlled аккордеон */}
              <Accordion
                activeKey={activeAccordion}
                onSelect={(key) => setActiveAccordion(key as string | null)}
                className={styles.darkAccordion}
              >
                <Accordion.Item eventKey="0">
                  <Accordion.Header>📄 ИНН</Accordion.Header>
                  <Accordion.Body>
                    <Form.Group className="mb-3" controlId="innDoc">
                      <Form.Label>
                        Номер ИНН <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        value={docData.inn}
                        onChange={(e) => {
                          setDocData({ ...docData, inn: e.target.value });
                          if (errors.inn) setErrors({ ...errors, inn: "" });
                        }}
                        className={`${styles.darkInput} ${errors.inn ? styles.inputError : ""}`}
                        placeholder="123456789012"
                        disabled={!isEditing}
                      />
                      {errors.inn && (
                        <div className={styles.fieldError}>{errors.inn}</div>
                      )}
                    </Form.Group>
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="1">
                  <Accordion.Header>📕 Паспорт</Accordion.Header>
                  <Accordion.Body>
                    <Form>
                      <div className={styles.formRow}>
                        <Form.Group className="mb-3" controlId="passportSeries">
                          <Form.Label>
                            Серия <span className="text-danger">*</span>
                          </Form.Label>
                          <Form.Control
                            type="text"
                            value={docData.passportSeries}
                            onChange={(e) => {
                              const val = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 4);
                              setDocData({ ...docData, passportSeries: val });
                              if (errors.passportSeries)
                                setErrors({ ...errors, passportSeries: "" });
                            }}
                            className={`${styles.darkInput} ${errors.passportSeries ? styles.inputError : ""}`}
                            placeholder="0000"
                            disabled={!isEditing}
                          />
                          {errors.passportSeries && (
                            <div className={styles.fieldError}>
                              {errors.passportSeries}
                            </div>
                          )}
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="passportNumber">
                          <Form.Label>
                            Номер <span className="text-danger">*</span>
                          </Form.Label>
                          <Form.Control
                            type="text"
                            value={docData.passportNumber}
                            onChange={(e) => {
                              const val = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6);
                              setDocData({ ...docData, passportNumber: val });
                              if (errors.passportNumber)
                                setErrors({ ...errors, passportNumber: "" });
                            }}
                            className={`${styles.darkInput} ${errors.passportNumber ? styles.inputError : ""}`}
                            placeholder="000000"
                            disabled={!isEditing}
                          />
                          {errors.passportNumber && (
                            <div className={styles.fieldError}>
                              {errors.passportNumber}
                            </div>
                          )}
                        </Form.Group>
                      </div>
                      <Form.Group className="mb-3" controlId="passportIssuedBy">
                        <Form.Label>
                          Кем выдан <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          value={docData.passportIssuedBy}
                          onChange={(e) => {
                            setDocData({
                              ...docData,
                              passportIssuedBy: e.target.value,
                            });
                            if (errors.passportIssuedBy)
                              setErrors({ ...errors, passportIssuedBy: "" });
                          }}
                          className={`${styles.darkInput} ${errors.passportIssuedBy ? styles.inputError : ""}`}
                          placeholder="ОУФМС России по г. Москве"
                          disabled={!isEditing}
                        />
                        {errors.passportIssuedBy && (
                          <div className={styles.fieldError}>
                            {errors.passportIssuedBy}
                          </div>
                        )}
                      </Form.Group>
                      <div className={styles.formRow}>
                        <Form.Group
                          className="mb-3"
                          controlId="passportIssueDate"
                        >
                          <Form.Label>
                            Дата выдачи <span className="text-danger">*</span>
                          </Form.Label>
                          <Form.Control
                            type="date"
                            value={docData.passportIssueDate}
                            onChange={(e) => {
                              setDocData({
                                ...docData,
                                passportIssueDate: e.target.value,
                              });
                              if (errors.passportIssueDate)
                                setErrors({ ...errors, passportIssueDate: "" });
                            }}
                            className={`${styles.darkInput} ${errors.passportIssueDate ? styles.inputError : ""}`}
                            disabled={!isEditing}
                          />
                          {errors.passportIssueDate && (
                            <div className={styles.fieldError}>
                              {errors.passportIssueDate}
                            </div>
                          )}
                        </Form.Group>
                        <Form.Group
                          className="mb-3"
                          controlId="passportDepartmentCode"
                        >
                          <Form.Label>
                            Код подразделения{" "}
                            <span className="text-danger">*</span>
                          </Form.Label>
                          <Form.Control
                            type="text"
                            value={docData.passportDepartmentCode}
                            onChange={(e) => {
                              setDocData({
                                ...docData,
                                passportDepartmentCode: e.target.value,
                              });
                              if (errors.passportDepartmentCode)
                                setErrors({
                                  ...errors,
                                  passportDepartmentCode: "",
                                });
                            }}
                            className={`${styles.darkInput} ${errors.passportDepartmentCode ? styles.inputError : ""}`}
                            placeholder="770-001"
                            disabled={!isEditing}
                          />
                          {errors.passportDepartmentCode && (
                            <div className={styles.fieldError}>
                              {errors.passportDepartmentCode}
                            </div>
                          )}
                        </Form.Group>
                      </div>
                      <div className={styles.formRow}>
                        <Form.Group className="mb-3" controlId="passportGender">
                          <Form.Label>
                            Пол <span className="text-danger">*</span>
                          </Form.Label>
                          <Form.Select
                            value={docData.passportGender}
                            onChange={(e) => {
                              setDocData({
                                ...docData,
                                passportGender: e.target.value,
                              });
                              if (errors.passportGender)
                                setErrors({ ...errors, passportGender: "" });
                            }}
                            className={`${styles.darkInput} ${errors.passportGender ? styles.inputError : ""}`}
                            disabled={!isEditing}
                          >
                            <option value="">Выберите пол</option>
                            <option value="Male">Мужской</option>
                            <option value="Female">Женский</option>
                          </Form.Select>
                          {errors.passportGender && (
                            <div className={styles.fieldError}>
                              {errors.passportGender}
                            </div>
                          )}
                        </Form.Group>
                        <Form.Group
                          className="mb-3"
                          controlId="passportDateOfBirth"
                        >
                          <Form.Label>
                            Дата рождения <span className="text-danger">*</span>
                          </Form.Label>
                          <Form.Control
                            type="date"
                            value={docData.passportDateOfBirth}
                            onChange={(e) => {
                              setDocData({
                                ...docData,
                                passportDateOfBirth: e.target.value,
                              });
                              if (errors.passportDateOfBirth)
                                setErrors({
                                  ...errors,
                                  passportDateOfBirth: "",
                                });
                            }}
                            className={`${styles.darkInput} ${errors.passportDateOfBirth ? styles.inputError : ""}`}
                            disabled={!isEditing}
                          />
                          {errors.passportDateOfBirth && (
                            <div className={styles.fieldError}>
                              {errors.passportDateOfBirth}
                            </div>
                          )}
                        </Form.Group>
                      </div>
                      <Form.Group
                        className="mb-3"
                        controlId="passportPlaceOfBirth"
                      >
                        <Form.Label>
                          Место рождения <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          value={docData.passportPlaceOfBirth}
                          onChange={(e) => {
                            setDocData({
                              ...docData,
                              passportPlaceOfBirth: e.target.value,
                            });
                            if (errors.passportPlaceOfBirth)
                              setErrors({
                                ...errors,
                                passportPlaceOfBirth: "",
                              });
                          }}
                          className={`${styles.darkInput} ${errors.passportPlaceOfBirth ? styles.inputError : ""}`}
                          placeholder="г. Москва"
                          disabled={!isEditing}
                        />
                        {errors.passportPlaceOfBirth && (
                          <div className={styles.fieldError}>
                            {errors.passportPlaceOfBirth}
                          </div>
                        )}
                      </Form.Group>
                    </Form>
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="2">
                  <Accordion.Header>🪪 СНИЛС</Accordion.Header>
                  <Accordion.Body>
                    <Form.Group className="mb-3" controlId="snilsNumber">
                      <Form.Label>
                        Номер СНИЛС <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        value={docData.snilsNumber}
                        onChange={(e) => {
                          setDocData({
                            ...docData,
                            snilsNumber: e.target.value,
                          });
                          if (errors.snilsNumber)
                            setErrors({ ...errors, snilsNumber: "" });
                        }}
                        className={`${styles.darkInput} ${errors.snilsNumber ? styles.inputError : ""}`}
                        placeholder="123-456-789 00"
                        disabled={!isEditing}
                      />
                      {errors.snilsNumber && (
                        <div className={styles.fieldError}>
                          {errors.snilsNumber}
                        </div>
                      )}
                    </Form.Group>
                    <Form.Group
                      className="mb-3"
                      controlId="snilsRegistrationDate"
                    >
                      <Form.Label>Дата регистрации</Form.Label>
                      <Form.Control
                        type="date"
                        value={docData.snilsRegistrationDate}
                        onChange={(e) => {
                          setDocData({
                            ...docData,
                            snilsRegistrationDate: e.target.value,
                          });
                          if (errors.snilsRegistrationDate)
                            setErrors({ ...errors, snilsRegistrationDate: "" });
                        }}
                        className={`${styles.darkInput} ${errors.snilsRegistrationDate ? styles.inputError : ""}`}
                        disabled={!isEditing}
                      />
                      {errors.snilsRegistrationDate && (
                        <div className={styles.fieldError}>
                          {errors.snilsRegistrationDate}
                        </div>
                      )}
                    </Form.Group>
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>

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

        <Tab eventKey="security" title="🔒 Безопасность">
          {/* ... содержимое вкладки Безопасность без изменений ... */}
          <div className="pt-3">
            <div className={styles.formContainer}>
              <Form>
                <Form.Group className="mb-3" controlId="currentPassword">
                  <Form.Label>Текущий пароль</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="••••••••"
                    className={styles.darkInput}
                    value={passwords.current}
                    onChange={(e) =>
                      setPasswords({ ...passwords, current: e.target.value })
                    }
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="newPassword">
                  <Form.Label>Новый пароль</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="••••••••"
                    className={styles.darkInput}
                    value={passwords.new}
                    onChange={(e) =>
                      setPasswords({ ...passwords, new: e.target.value })
                    }
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="confirmPassword">
                  <Form.Label>Подтвердите новый пароль</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="••••••••"
                    className={styles.darkInput}
                    value={passwords.confirm}
                    onChange={(e) =>
                      setPasswords({ ...passwords, confirm: e.target.value })
                    }
                  />
                </Form.Group>
                <div className={styles.formActionsRight}>
                  <Button
                    variant="info"
                    onClick={handleChangePassword}
                    className="text-dark fw-bold"
                  >
                    Сменить пароль
                  </Button>
                </div>
              </Form>
            </div>
          </div>
        </Tab>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
