import { Modal, Button } from "react-bootstrap";
import styles from "./PortfoliosPage.module.css";

interface DeletePortfolioModalProps {
  isOpen: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeletePortfolioModal({
  isOpen,
  isDeleting,
  onClose,
  onConfirm,
}: DeletePortfolioModalProps) {
  return (
    <Modal
      show={isOpen}
      onHide={onClose}
      centered
      contentClassName={styles.deleteModalContent}
    >
      <Modal.Header closeButton closeVariant="white">
        <Modal.Title>Удаление портфеля</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Вы уверены, что хотите удалить портфель? Это действие нельзя отменить.
      </Modal.Body>
      <Modal.Footer>
        <Button
          variant="outline-secondary"
          onClick={onClose}
          disabled={isDeleting}
        >
          Отмена
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={isDeleting}>
          {isDeleting ? "Удаление..." : "Удалить"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}