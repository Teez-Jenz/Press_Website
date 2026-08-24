"use client";

export function DeleteConfirmModal({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    isDeleting,
}: {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    isDeleting: boolean;
}) {
    if (!isOpen) return null;

    return (
        <div className="admin-modal-overlay" onClick={onCancel}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                <h3 className="admin-modal__title">{title}</h3>
                <p className="admin-modal__message">{message}</p>
                <div className="admin-modal__actions">
                    <button
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="admin-btn admin-btn--secondary"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="admin-btn admin-btn--danger"
                    >
                        {isDeleting ? "Deleting…" : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}