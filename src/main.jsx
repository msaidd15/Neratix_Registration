import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import AppErrorBoundary from "./components/common/AppErrorBoundary";
import { firebaseInitError } from "./lib/firebase";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      {firebaseInitError ? (
        <main className="mx-auto mt-12 max-w-2xl rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <h1 className="mb-2 text-xl font-semibold">Aplikasi belum bisa dijalankan</h1>
          <p className="text-sm">{firebaseInitError}</p>
          <p className="mt-3 text-sm">Buat file .env dari .env.example lalu isi semua nilai VITE_FIREBASE_*.</p>
        </main>
      ) : (
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      )}
    </AppErrorBoundary>
  </React.StrictMode>
);
