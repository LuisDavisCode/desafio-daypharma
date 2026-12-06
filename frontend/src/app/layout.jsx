import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
    title: 'Day Pharma - Gestão de Estoque Farmacêutico',
    description: 'Sistema completo de controle de produtos, lotes, validades e movimentações de estoque da Day Pharma.',
};

export default function RootLayout({ children }) {
    return (
        <html lang="pt-BR">
        <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
        </main>
        </body>
        </html>
    );
}