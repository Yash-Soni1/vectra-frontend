import { useState, useRef, useEffect } from "react";
import { Plus, Search, UserCircle2, LogOut, FolderPlus, FilePlus } from "lucide-react";

interface TopbarProps {
  searchValue: string;
  setSearchValue: (value: string) => void;
  onUploadFile: (file: File) => void;
  onUploadFolder: (files: FileList) => void;
  onLogout: () => void;
}

export default function Topbar({
  searchValue,
  setSearchValue,
  onUploadFile,
  onUploadFolder,
  onLogout,
}: TopbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const newRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) &&
        (newRef.current && !newRef.current.contains(event.target as Node))
      ) {
        setMenuOpen(false);
        setNewOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Hidden file inputs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 relative">
      <div className="flex items-center space-x-4">
        <div className="relative" ref={newRef}>
          <button
            type="button"
            onClick={() => setNewOpen(!newOpen)}
            className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            <Plus className="h-5 w-5" />
            New
          </button>

          {newOpen && (
            <div className="absolute mt-2 w-44 bg-white border border-gray-200 rounded shadow-md z-50">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <FilePlus className="h-4 w-4" /> Upload File
              </button>
              <button
                onClick={() => folderInputRef.current?.click()}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <FolderPlus className="h-4 w-4" /> Upload Folder
              </button>
            </div>
          )}
        </div>

        {/* Hidden inputs */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadFile(file);
          }}
        />
        <input
          ref={folderInputRef}
          type="file"
          webkitdirectory="true"
          directory="true"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = e.target.files;
            if (files) onUploadFolder(files);
          }}
        />

        <div className="relative">
          <input
            type="text"
            placeholder="Search your files"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="border border-gray-300 rounded pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* Profile dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="User menu"
        >
          <UserCircle2 className="h-10 w-10 text-gray-600" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded shadow-md z-50">
            <button
              onClick={() => {
                setMenuOpen(false);
                onLogout();
              }}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
