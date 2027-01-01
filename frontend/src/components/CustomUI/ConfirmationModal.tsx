import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Info, X } from 'lucide-react';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = 'info'
}) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="relative z-50">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-zinc-950/45 transition-opacity"
                    />

                    <div className="fixed inset-0 z-10 flex items-center justify-center p-4 overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98, y: 8 }}
                            transition={{ duration: 0.16, ease: "easeOut" }}
                            className="saas-modal max-w-md"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="confirmation-modal-title"
                        >
                            <div className="saas-modal-header">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border ${
                                        variant === 'danger'
                                            ? 'bg-red-50 border-red-200 text-red-700'
                                            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    }`}>
                                        {variant === 'danger' ? (
                                            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                                        ) : (
                                            <Info className="h-4 w-4" aria-hidden="true" />
                                        )}
                                    </div>
                                    <h3
                                        id="confirmation-modal-title"
                                        className="text-base font-semibold text-zinc-950 truncate"
                                    >
                                        {title}
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                                    onClick={onClose}
                                    aria-label="Close dialog"
                                >
                                    <X className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>

                            <div className="saas-modal-body">
                                <p className="text-sm text-zinc-700 leading-relaxed">
                                    {message}
                                </p>
                            </div>

                            <div className="saas-modal-footer">
                                <button
                                    type="button"
                                    className="saas-btn saas-btn-secondary"
                                    onClick={onClose}
                                >
                                    {cancelText}
                                </button>
                                <button
                                    type="button"
                                    className={`saas-btn ${
                                        variant === 'danger' ? 'saas-btn-danger' : 'saas-btn-primary'
                                    }`}
                                    onClick={() => {
                                        onConfirm();
                                        onClose();
                                    }}
                                >
                                    {confirmText}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default ConfirmationModal;
