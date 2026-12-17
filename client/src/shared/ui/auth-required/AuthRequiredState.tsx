import PageStateCard from "../error-card/PageStateCard";
import { useAuth } from "../../auth/AuthContext";

interface AuthRequiredStateProps {
  message?: string;
  className?: string;
}

export const AuthRequiredState: React.FC<AuthRequiredStateProps> = ({
  message = "Войдите, чтобы продолжить.",
  className,
}) => {
  const { login } = useAuth();
  return (
    <div className={className}>
      <PageStateCard
        icon="🔒"
        title="Требуется авторизация"
        message={message}
        retryLabel="Войти / Зарегистрироваться"
        onRetry={login}
      />
    </div>
  );
};