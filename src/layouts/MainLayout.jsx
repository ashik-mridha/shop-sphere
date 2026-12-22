import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import MobileBottomNav from "../components/layout/MobileBottomNav";

export default function MainLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 md:pb-10">
                {children}
            </main>
            <Footer />
            <MobileBottomNav />
        </div>
    );
}
