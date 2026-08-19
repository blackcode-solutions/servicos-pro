// app/layout.tsx
import "./globals.css";

export const metadata = {
  title: "Serviços Pro — Painel do Administrador",
  description: "Painel administrativo",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}