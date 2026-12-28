"use client";

import { useEffect, useId, type ReactNode } from "react";
import { X } from "lucide-react";
import { workspaceTheme } from "../workspace-theme";

type ModalSize = "sm" | "md" | "lg" | "xl";

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    size?: ModalSize;
    footer?: ReactNode;
};

const sizeClasses: Record<ModalSize, string> = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
};

export default function Modal({
    isOpen, onClose, title, children, size = "md", footer,
}: ModalProps) {
    const titleId = useId();
    useEffect(() => {
        if (!isOpen) return;
        const previousOverflow = document.body.style.overflow;
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !event.defaultPrevented) onClose();
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleEscape);
        return () => {
            window.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D1E17]/50 p-4 backdrop-blur-sm"
            onMouseDown={event => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                aria-label={title ? undefined : "Workspace dialog"}
                className={`flex max-h-[90dvh] min-w-0 w-full flex-col overflow-hidden rounded-2xl
                    bg-white text-[#1E3B2F] shadow-2xl ${sizeClasses[size]}`}
                style={{ fontFamily: workspaceTheme.font }}
            >
                {title && (
                    <div className="flex shrink-0 items-center justify-between gap-3 border-b-[3px] border-[#C8B48A] bg-[#1E3B2F] px-4 py-4 text-[#F5F0E6] sm:px-6">
                        <h2 id={titleId} className="text-lg font-semibold tracking-tight">
                            {title}
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close modal"
                            className="grid size-9 shrink-0 place-items-center rounded-lg transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C8B48A]"
                        >
                            <X size={20} />
                        </button>
                    </div>
                )}
                <div className="min-h-0 overflow-auto overscroll-contain bg-[#FCFBF8] p-4 sm:p-6">
                    {children}
                </div>
                {footer && (
                    <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-[#C8B48A]/60 bg-white px-4 py-4 sm:px-6">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
