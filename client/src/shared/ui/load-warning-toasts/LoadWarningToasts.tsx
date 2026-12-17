import React from "react";
import { Toast, ToastContainer } from "react-bootstrap";

interface LoadWarningToastsProps {
  slow: {
    show: boolean;
    onClose: () => void;
    title: string;
    body: string;
  };
  empty: {
    show: boolean;
    onClose: () => void;
    title: string;
    body: string;
  };
}

export const LoadWarningToasts: React.FC<LoadWarningToastsProps> = ({
  slow,
  empty,
}) => (
  <ToastContainer
    position="top-end"
    className="p-3"
    style={{ position: "fixed", zIndex: 9999 }}
  >
    <Toast
      show={slow.show}
      onClose={slow.onClose}
      bg="warning"
      delay={15000}
      autohide
    >
      <Toast.Header>
        <strong className="me-auto">{slow.title}</strong>
      </Toast.Header>
      <Toast.Body className="text-dark">{slow.body}</Toast.Body>
    </Toast>
    <Toast
      show={empty.show}
      onClose={empty.onClose}
      bg="primary"
      delay={15000}
      autohide
    >
      <Toast.Header>
        <strong className="me-auto">{empty.title}</strong>
      </Toast.Header>
      <Toast.Body className="text-white">{empty.body}</Toast.Body>
    </Toast>
  </ToastContainer>
);