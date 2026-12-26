import React, { useEffect, useCallback } from "react";
import { useLanguage } from "../../context/LanguageContext";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string; // e.g., "max-w-md", "max-w-lg"
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidthClass = "max-w-md"
}) => {
  const { t } = useLanguage();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden"; // Prevent scrolling when modal is open
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-2 sm:p-4 overflow-y-auto select-none animate-fadeIn transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-lg border border-[#e7eaec] w-full max-h-[92vh] supports-[height:92dvh]:max-h-[92dvh] flex flex-col shadow-lg overflow-hidden transform scale-100 transition-transform duration-200 ${maxWidthClass}`}
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking modal content
      >
        {/* Modal Header */}
        <div className="bg-sidebar text-white px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center gap-3 shrink-0 select-none">
          <h3 id="modal-title" className="font-semibold text-[14px] sm:text-[15px] truncate">{t(title)}</h3>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="shrink-0 w-7 h-7 flex items-center justify-center text-white hover:text-teal font-bold bg-transparent border-0 cursor-pointer text-[16px] focus:outline-none transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
