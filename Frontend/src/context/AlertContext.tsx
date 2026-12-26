import React, { createContext, useContext, useState, useCallback } from "react";
import { Icon } from "../components/ui/Icon";
import { Button } from "../components/ui/Button";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "primary";
}

export interface AlertOptions {
  title?: string;
  message: string;
  type?: ToastType;
  buttonText?: string;
}

interface AlertContextType {
  showToast: (message: string, type?: ToastType) => void;
  showAlert: (message: string | AlertOptions, type?: ToastType) => Promise<void>;
  showConfirm: (options: string | ConfirmOptions) => Promise<boolean>;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Alert Modal State
  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: ToastType;
    buttonText: string;
    resolve: () => void;
  } | null>(null);

  // Confirm Modal State
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    variant: "danger" | "warning" | "primary";
    resolve: (result: boolean) => void;
  } | null>(null);

  // Show Toast Popup
  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Show Alert Dialog Popup
  const showAlert = useCallback((options: string | AlertOptions, type: ToastType = "info"): Promise<void> => {
    return new Promise((resolve) => {
      let config: AlertOptions = typeof options === "string" ? { message: options, type } : options;
      setAlertState({
        isOpen: true,
        title: config.title || (config.type === "error" ? "Error Notification" : config.type === "warning" ? "Notice" : "System Notification"),
        message: config.message,
        type: config.type || "info",
        buttonText: config.buttonText || "Got It",
        resolve,
      });
    });
  }, []);

  const handleCloseAlert = () => {
    if (alertState) {
      alertState.resolve();
      setAlertState(null);
    }
  };

  // Show Confirm Modal Popup
  const showConfirm = useCallback((options: string | ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      let config: ConfirmOptions = typeof options === "string" ? { message: options } : options;
      setConfirmState({
        isOpen: true,
        title: config.title || "Confirm Action",
        message: config.message,
        confirmText: config.confirmText || "Confirm",
        cancelText: config.cancelText || "Cancel",
        variant: config.variant || "danger",
        resolve,
      });
    });
  }, []);

  const handleConfirmResult = (result: boolean) => {
    if (confirmState) {
      confirmState.resolve(result);
      setConfirmState(null);
    }
  };

  return (
    <AlertContext.Provider value={{ showToast, showAlert, showConfirm }}>
      {children}

      {/* TOAST POPUP STACK (Top-Right Floating) */}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          const bgColors = {
            success: "bg-emerald-600 text-white shadow-emerald-600/30",
            error: "bg-rose-600 text-white shadow-rose-600/30",
            warning: "bg-amber-500 text-white shadow-amber-500/30",
            info: "bg-blue-600 text-white shadow-blue-600/30",
          };

          const icons = {
            success: "fa-check-circle",
            error: "fa-exclamation-circle",
            warning: "fa-exclamation-triangle",
            info: "fa-info-circle",
          };

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto p-3.5 rounded-lg shadow-lg flex items-center justify-between gap-3 text-xs font-semibold transform transition-all duration-300 animate-slide-in ${bgColors[toast.type]}`}
            >
              <div className="flex items-center gap-2.5">
                <Icon name={icons[toast.type]} className="text-base shrink-0" />
                <span className="leading-snug">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="opacity-80 hover:opacity-100 transition-opacity p-1 cursor-pointer shrink-0"
              >
                <Icon name="fa-times" />
              </button>
            </div>
          );
        })}
      </div>

      {/* CUSTOM ALERT MODAL POPUP */}
      {alertState && alertState.isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 overflow-y-auto bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] supports-[height:90dvh]:max-h-[90dvh] overflow-y-auto p-4 sm:p-6 text-center space-y-4 border border-gray-100 transform transition-all animate-scale-up">
            <div className="mx-auto w-14 h-14 rounded-full flex items-center justify-center text-2xl"
              style={{
                backgroundColor: alertState.type === "error" ? "#fee2e2" : alertState.type === "warning" ? "#fef3c7" : "#d1fae5",
                color: alertState.type === "error" ? "#dc2626" : alertState.type === "warning" ? "#d97706" : "#059669"
              }}
            >
              <Icon name={alertState.type === "error" ? "fa-exclamation-circle" : alertState.type === "warning" ? "fa-exclamation-triangle" : "fa-check-circle"} />
            </div>

            <div>
              <h3 className="text-base font-bold text-gray-900 m-0">{alertState.title}</h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed m-0">{alertState.message}</p>
            </div>

            <div className="pt-2">
              <Button
                variant={alertState.type === "error" ? "danger" : "primary"}
                onClick={handleCloseAlert}
                className="w-full py-2.5 font-bold text-xs"
              >
                {alertState.buttonText}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRM MODAL POPUP */}
      {confirmState && confirmState.isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 overflow-y-auto bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] supports-[height:90dvh]:max-h-[90dvh] overflow-y-auto p-4 sm:p-6 space-y-4 border border-gray-100 transform transition-all animate-scale-up">
            <div className="flex items-start gap-3">
              <div className={`p-3 rounded-full shrink-0 ${confirmState.variant === "danger" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                <Icon name={confirmState.variant === "danger" ? "fa-trash" : "fa-question-circle"} className="text-xl" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900 m-0">{confirmState.title}</h3>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed m-0">{confirmState.message}</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-gray-100">
              <Button
                variant="secondary"
                onClick={() => handleConfirmResult(false)}
                className="px-4 py-2 text-xs font-semibold"
              >
                {confirmState.cancelText}
              </Button>
              <Button
                variant={confirmState.variant === "danger" ? "danger" : "primary"}
                onClick={() => handleConfirmResult(true)}
                className="px-5 py-2 text-xs font-bold"
              >
                {confirmState.confirmText}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("useAlert must be used within an AlertProvider");
  }
  return context;
};
