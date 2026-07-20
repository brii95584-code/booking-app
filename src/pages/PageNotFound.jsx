import { Link } from "react-router-dom";
import { Scissors } from "lucide-react";

export default function PageNotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-pink-50 flex items-center justify-center mb-4">
        <Scissors className="w-7 h-7 text-pink-400" />
      </div>
      <h1 className="text-xl font-bold text-stone-900">Page not found</h1>
      <p className="text-stone-500 text-sm mt-1">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-6 h-11 px-6 rounded-2xl bg-primary text-primary-foreground font-semibold leading-[44px]">
        Back Home
      </Link>
    </div>
  );
}
