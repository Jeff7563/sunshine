import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

class ErrorBoundary extends React.Component<React.PropsWithChildren<{}>, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Unhandled UI error caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-xl w-full bg-white border border-rose-100 shadow-lg rounded-3xl p-8 text-center">
            <h1 className="text-2xl font-semibold text-slate-900">เกิดข้อผิดพลาดในระบบ</h1>
            <p className="mt-4 text-slate-600">
              มีปัญหาในการแสดงผลหน้าเว็บนี้ กรุณารีเฟรช หรือกลับไปยังหน้าหลัก
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-3 rounded-xl bg-primary-500 text-white font-medium hover:bg-primary-600 transition"
              >
                รีเฟรชหน้า
              </button>
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
              >
                กลับหน้าหลัก
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
