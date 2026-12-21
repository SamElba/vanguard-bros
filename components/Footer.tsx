import { site } from "@/lib/site";

export default function Footer() {
    return (
        <footer className="border-t border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-8 text-sm text-gray-500">
            © 2026 {site.name}. Serving {site.serviceArea}.
        </div>
        </footer>
    );
}
