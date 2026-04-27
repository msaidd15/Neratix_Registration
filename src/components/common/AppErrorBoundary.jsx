import { Component } from "react";

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Terjadi error tidak terduga." };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto mt-12 max-w-2xl rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <h1 className="mb-2 text-xl font-semibold">Aplikasi mengalami error</h1>
          <p className="text-sm">{this.state.message}</p>
          <p className="mt-3 text-sm">Refresh halaman. Jika masih muncul, cek konfigurasi Firebase di file .env.</p>
        </main>
      );
    }

    return this.props.children;
  }
}
