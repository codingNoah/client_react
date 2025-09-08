import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export function ToastProvider() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={false}
      hideProgressBar={true}
      newestOnTop={true}
      closeOnClick={false}
      rtl={false}
      pauseOnFocusLoss
      draggable={false}
      theme="light"
      className="!top-[64px] !w-auto !max-w-none !left-0 !right-0 sm:!left-auto sm:!right-4 [&_.Toastify__toast]:!w-full [&_.Toastify__toast]:!max-w-none [&_.Toastify__toast]:!mb-4     sm:[&_.Toastify__toast]:!w-auto sm:[&_.Toastify__toast]:!max-w-[500px] sm:[&_.Toastify__toast]:!mb-0"
    />
  );
}
