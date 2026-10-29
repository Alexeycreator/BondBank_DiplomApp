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
  // Оставляем только цифры
  let digits = value.replace(/\D/g, "");

  // Если пусто — возвращаем пустую строку
  if (!digits) return "";

  // Обработка начала ввода:
  // Если пользователь ввел 7 или 8, запоминаем это как первую цифру
  // (Остальные будут отброшены, если их больше 11)
  let prefix = "";
  if (digits[0] === "7" || digits[0] === "8") {
    prefix = digits[0];
    digits = digits.slice(1);
  } else {
    // Если начал вводить не с 7/8, считаем, что это код без префикса,
    // автоматически подставляем +7 (или 8, если так удобнее)
    prefix = "+7";
  }

  // Ограничиваем до 10 цифр (после префикса)
  digits = digits.slice(0, 10);

  let formatted = prefix;

  if (digits.length > 0) {
    formatted += ` (${digits.slice(0, 3)}`;
  }
  if (digits.length > 3) {
    formatted += `) ${digits.slice(3, 6)}`;
  }
  if (digits.length > 6) {
    formatted += `-${digits.slice(6, 8)}`;
  }
  if (digits.length > 8) {
    formatted += `-${digits.slice(8, 10)}`;
  }

  return formatted;
};

const isValidPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 11;
};

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  // Флаг для предотвращения дублирования запросов в Strict Mode
  const isMountedRef = useRef(true);
  // Сохраняем showToast в ref, чтобы не добавлять его в зависимости useEffect
  const showToastRef = useRef(showToast);

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [formData, setFormData] = useState({
    lastName: "",
    firstName: "",
    middleName: "",
    email: "",
    phone: "",
  });

  const [docData, setDocData] = useState({
    inn: "",
    passportSeries: "",
    passportNumber: "",
    passportIssuedBy: "",
    passportIssueDate: "",
    snils: "",
  });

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
          console.error("Не удалось загрузить данные документов профиля:", {
            passportError:
              passportResult.status === "rejected"
                ? passportResult.reason
                : undefined,
            snilsError:
              snilsResult.status === "rejected"
                ? snilsResult.reason
                : undefined,
          });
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
          snils: snils?.number || "",
        });
      } catch (error: unknown) {
        if (!isMountedRef.current) return;
        console.error("Ошибка загрузки профиля:", error);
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
  }, []); // Пустой массив зависимостей — эффект сработает 1 раз
  
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData({ ...formData, phone: formatted });
    if (errors.phone) setErrors({ ...errors, phone: "" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setErrors({});
    // Сбрасываем данные, перезапрашивая их (или можно сохранить исходные)
    // Для простоты просто переключаем режим, данные в стейте остаются текущими
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.lastName.trim()) newErrors.lastName = "Введите фамилию";
    if (!formData.firstName.trim()) newErrors.firstName = "Введите имя";
    if (!formData.phone.trim()) {
      newErrors.phone = "Введите телефон";
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = "Телефон должен содержать 11 цифр";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = () => {
    if (!validateForm()) {
      showToast("Ошибка", "Проверьте правильность заполнения полей", "danger");
      return;
    }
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
              <Accordion defaultActiveKey="0" className={styles.darkAccordion}>
                <Accordion.Item eventKey="0">
                  <Accordion.Header>📄 ИНН</Accordion.Header>
                  <Accordion.Body>
                    <Form.Group className="mb-3" controlId="innDoc">
                      <Form.Label>Номер ИНН</Form.Label>
                      <Form.Control
                        type="text"
                        value={docData.inn}
                        onChange={(e) =>
                          setDocData({ ...docData, inn: e.target.value })
                        }
                        className={styles.darkInput}
                        placeholder="Не указан"
                        disabled={!isEditing}
                      />
                    </Form.Group>
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="1">
                  <Accordion.Header>📕 Паспорт</Accordion.Header>
                  <Accordion.Body>
                    <Form>
                      <div className={styles.formRow}>
                        <Form.Group className="mb-3" controlId="passportSeries">
                          <Form.Label>Серия</Form.Label>
                          <Form.Control
                            type="text"
                            value={docData.passportSeries}
                            onChange={(e) =>
                              setDocData({
                                ...docData,
                                passportSeries: e.target.value,
                              })
                            }
                            className={styles.darkInput}
                            placeholder="0000"
                            disabled={!isEditing}
                          />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="passportNumber">
                          <Form.Label>Номер</Form.Label>
                          <Form.Control
                            type="text"
                            value={docData.passportNumber}
                            onChange={(e) =>
                              setDocData({
                                ...docData,
                                passportNumber: e.target.value,
                              })
                            }
                            className={styles.darkInput}
                            placeholder="000000"
                            disabled={!isEditing}
                          />
                        </Form.Group>
                      </div>
                      <Form.Group className="mb-3" controlId="passportIssuedBy">
                        <Form.Label>Кем выдан</Form.Label>
                        <Form.Control
                          type="text"
                          value={docData.passportIssuedBy}
                          onChange={(e) =>
                            setDocData({
                              ...docData,
                              passportIssuedBy: e.target.value,
                            })
                          }
                          className={styles.darkInput}
                          placeholder="ОУФМС России по г. Москве"
                          disabled={!isEditing}
                        />
                      </Form.Group>
                      <Form.Group
                        className="mb-3"
                        controlId="passportIssueDate"
                      >
                        <Form.Label>Дата выдачи</Form.Label>
                        <Form.Control
                          type="date"
                          value={docData.passportIssueDate}
                          onChange={(e) =>
                            setDocData({
                              ...docData,
                              passportIssueDate: e.target.value,
                            })
                          }
                          className={styles.darkInput}
                          disabled={!isEditing}
                        />
                      </Form.Group>
                    </Form>
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="2">
                  <Accordion.Header>🪪 СНИЛС</Accordion.Header>
                  <Accordion.Body>
                    <Form.Group className="mb-3" controlId="snils">
                      <Form.Label>Номер СНИЛС</Form.Label>
                      <Form.Control
                        type="text"
                        value={docData.snils}
                        onChange={(e) =>
                          setDocData({ ...docData, snils: e.target.value })
                        }
                        className={styles.darkInput}
                        placeholder="123-456-789 00"
                        disabled={!isEditing}
                      />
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
