/* =====================
   SweetAlert wrapper
===================== */

import Swal from "sweetalert2";
import { workspaceTheme } from "../../components/workspace-theme";

const dialog = Swal.mixin({
    background: workspaceTheme.header,
    color: workspaceTheme.text,
    confirmButtonColor: workspaceTheme.primary,
    cancelButtonColor: workspaceTheme.muted,
    backdrop: "rgba(13, 30, 23, 0.50)",
    customClass: { popup: '[font-family:Inter,Segoe_UI,system-ui,Arial,sans-serif]' },
});

const SweetAlert = {
    successAlert: (title: string = "Success", text: string = "") => {
        return dialog.fire({
            title,
            text,
            icon: "success",
            iconColor: workspaceTheme.primary,
            confirmButtonText: "OK",
        });
    },

    successAlertFunction: (title: string = "Success", text: string = "", runFuction: () => void, onCLose: () => void) => {
        return dialog.fire({
            title,
            text,
            icon: "success",
            iconColor: workspaceTheme.primary,
            confirmButtonText: "OK",
        }).then((result) => {
            if (result.isConfirmed && typeof runFuction === "function" || result.isDismissed) {
                runFuction();
                onCLose();
            }
        });
    },

    warningAlert: (title: string = "Warning", text: string = "") => {
        return dialog.fire({
            title,
            text,
            icon: "warning",
            iconColor: workspaceTheme.primary,
            showCancelButton: true,
            confirmButtonText: "OK",
        });
    },

    errorAlert: (title: string = "Error", text: string = "") => {
        return dialog.fire({
            title,
            text,
            icon: "error",
            confirmButtonText: "OK",
        });
    },



    confirmationAlert: (
        title: string = "Are you sure?",
        text: string = "",
        onConfirm: () => void // Typing `onConfirm` as a callback function with no arguments
    ) => {
        return dialog.fire({
            title,
            text,
            icon: "warning",
            iconColor: workspaceTheme.primary,
            showCancelButton: true,
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed && typeof onConfirm === "function") {
                onConfirm();
            }
        });
    },

    confirmationAlert2: async (
        title: string = "Are you sure?",
        text: string = ""
    ): Promise<boolean> => {
        const result = await dialog.fire({
            title,
            text,
            icon: "warning",
            iconColor: workspaceTheme.primary,
            showCancelButton: true,
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        });

        return result.isConfirmed;
    },
};

export default SweetAlert;
