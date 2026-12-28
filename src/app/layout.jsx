import './globals.css';
import ThemeRegistry from '@/components/ThemeRegistry';

export const metadata = {
  title: 'HunianKita — Katalog Jual Beli & Sewa Rumah',
  description: 'Platform katalog properti untuk jual beli dan sewa rumah di Indonesia.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
