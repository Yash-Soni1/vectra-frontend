import { Link } from "react-router-dom";
import VectraLogo from "@/assets/Vectra-logo.png";

export default function Navbar() {
  return (
    <nav className="bg-[#f4f4f4] shadow sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
       <div className="flex items-center gap-2">
            <img src={VectraLogo} alt="" height={75} width={75} />
            <Link to="/" className="text-2xl font-bold text-neutral-600">Vectra</Link>
       </div>
        <div className="flex gap-6 items-center">
          <Link to="/login" className="text-gray-600 border border-transparent px-8 py-2 rounded-full hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50 transition-all duration-150">Login</Link>
          <Link to="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-400">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
