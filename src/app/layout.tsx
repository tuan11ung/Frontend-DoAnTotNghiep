import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import '@/src/styles/globals.css';
import '@/src/styles/admin-typography.css';
import '@/src/shared/components/record-typography.css';
import { BusinessTimeProvider } from '@/src/shared/components/BusinessTimeProvider';
import { Suspense } from 'react';
import { MedicalChatWidget } from '@/src/features/medical-chat/MedicalChatWidget';

const manrope = Manrope({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MedConnect - Nền tảng Đặt khám & Y tế Trực tuyến Hàng đầu',
  description: 'Đặt khám với hơn 1000 bác sĩ đã kết nối chính thức với MedConnect để có số thứ tự và khung giờ khám trước.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-800">
        <BusinessTimeProvider>{children}<Suspense fallback={null}><MedicalChatWidget /></Suspense></BusinessTimeProvider>

      </body>
    </html>
  );
}
