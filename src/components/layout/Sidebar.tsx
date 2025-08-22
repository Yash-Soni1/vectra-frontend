import {
  Folder,
  Users,
  Clock,
  Trash2,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import Logo from "@/assets/Vectra-logo.png";

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="flex items-center bg-[#f4f4f4] px-6 py-4 font-bold text-xl border-b border-gray-200">
        <img src={Logo} alt="" width={75} height={75} />
        Vectra
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2 text-gray-700">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex items-center gap-2 p-2 rounded hover:bg-gray-100 ${
              isActive ? "bg-gray-200 font-semibold" : ""
            }`
          }
        >
          <Folder className="h-6 w-6" />
          My Drive
        </NavLink>
        <NavLink
          to="/shared"
          className={({ isActive }) =>
            `flex items-center gap-2 p-2 rounded hover:bg-gray-100 ${
              isActive ? "bg-gray-200 font-semibold" : ""
            }`
          }
        >
          <Users className="h-6 w-6" />
          Shared with me
        </NavLink>
        <NavLink
          to="/recent"
          className={({ isActive }) =>
            `flex items-center gap-2 p-2 rounded hover:bg-gray-100 ${
              isActive ? "bg-gray-200 font-semibold" : ""
            }`
          }
        >
          <Clock className="h-6 w-6" />
          Recent
        </NavLink>
        <NavLink
          to="/trash"
          className={({ isActive }) =>
            `flex items-center gap-2 p-2 rounded hover:bg-gray-100 text-red-600 ${
              isActive ? "bg-red-100 font-semibold" : ""
            }`
          }
        >
          <Trash2 className="h-6 w-6" />
          Trash
        </NavLink>
      </nav>
    </aside>
  );
}
