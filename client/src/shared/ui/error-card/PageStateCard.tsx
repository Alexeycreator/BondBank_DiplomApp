import React from "react";
import ErrorCard from "./ErrorCard";

interface PageStateCardProps {
  icon: string;
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
  minHeight?: string;
}

const PageStateCard: React.FC<PageStateCardProps> = ({
  icon,
  title,
  message,
  retryLabel,
  onRetry,
  minHeight = "60vh",
}) => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight,
    }}
  >
    <ErrorCard
      icon={icon}
      title={title}
      message={message}
      retryLabel={retryLabel}
      onRetry={onRetry}
    />
  </div>
);

export default PageStateCard;
