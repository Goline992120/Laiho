import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    console.error('Application boundary caught:', error.name || 'Error');
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="safe-screen safe-top safe-bottom flex items-center justify-center bg-[#070b06] p-6 text-[#eef5ea]">
          <div className="w-full max-w-lg rounded-2xl border border-red-500/40 bg-[#111a10] p-6">
            <h1 className="text-lg font-extrabold text-red-300">
              Trang đặt tài xế tạm gặp sự cố kết nối
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#cde0c8]">
              Không thể tải giao diện lúc này. Vui lòng tải lại trang hoặc gọi trực tiếp Hotline Lái xe hộ 24/7 (0839 190 963) hoặc Tổng đài điều phối (0949 899 681).
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] rounded-xl bg-[#8bc53f] px-4 py-2.5 text-xs font-extrabold text-[#070b06] hover:brightness-105"
              >
                Tải lại ứng dụng
              </button>
              <a
                href="tel:0839190963"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#f2c94c] px-4 py-2.5 text-xs font-extrabold text-[#070b06] hover:brightness-105"
              >
                Gọi 0839 190 963
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
