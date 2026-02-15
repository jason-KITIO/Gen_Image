import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Générateur de Personnages IA',
  description: 'Créez des personnages ultra-réalistes et cohérents avec l\'IA',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
