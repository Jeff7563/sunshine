import React, { Component, ErrorInfo, ReactNode } from 'react';
import { logger } from '../utils/logger';
import { FaExclamationTriangle, FaSyncAlt } from 'react-icons/fa';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // อัปเดต state เพื่อให้การเรนเดอร์ครั้งต่อไปแสดง UI สำรอง
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // บันทึกข้อผิดพลาดลงในระบบ Logger กลางของเรา
    logger.error(
      `UI Crash: ${error.message}`,
      {
        severity: 'critical',
        details: {
          stack: error.stack,
          componentStack: errorInfo.componentStack
        }
      }
    );
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <FaExclamationTriangle size={40} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">ขออภัย! เกิดข้อผิดพลาด</h1>
            <p className="text-sm font-semibold text-gray-500 mb-8 leading-relaxed">
              ระบบตรวจพบข้อผิดพลาดบางอย่างในหน้าจอนี้ ทีมงานได้รับการแจ้งเตือนแล้ว คุณสามารถลองรีเฟรชหน้าจอเพื่อกลับมาใช้งานใหม่ได้ครับ
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-2xl text-base font-semibold transition-all active:scale-95 shadow-lg shadow-orange-100"
            >
              <FaSyncAlt /> รีเฟรชหน้าจอ
            </button>
            <p className="mt-6 text-[10px] font-mono text-gray-300 break-all bg-gray-50 p-3 rounded-lg uppercase tracking-tighter">
              Error: {this.state.error?.message}
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
