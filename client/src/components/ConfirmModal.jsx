import { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';

export function ConfirmModal({ show, onHide, onConfirm, title, body, confirmLabel = 'Confirm', variant = 'danger', loading = false }) {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{body}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={loading}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm} disabled={loading}>
          {loading ? <span className="spinner-border spinner-border-sm" role="status" /> : confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}