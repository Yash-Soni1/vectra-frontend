/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import { FileText, Trash2, RefreshCw } from "lucide-react";

interface TrashFile {
  id: string;
  name: string;
  type: string;
  size: number;
  path: string;
  created_at: string;
  user_id: string;
}

export default function TrashPage() {
  const [trashFiles, setTrashFiles] = useState<TrashFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Fetch current logged-in user
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) return console.error("Error fetching user:", error);
      if (user) setUserId(user.id);
    };

    getUser();
  }, []);

  // Fetch trash files whenever userId changes
  useEffect(() => {
    if (userId) fetchTrashFiles();
  }, [userId]);

  const fetchTrashFiles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("trash")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching trash files:", error);
    } else {
      setTrashFiles(data);
    }
    setLoading(false);
  };

  const restoreFile = async (file: TrashFile) => {
    const { error: insertError } = await supabase
      .from("files")
      .insert({
        id: file.id,
        name: file.name,
        type: file.type,
        size: file.size,
        path: file.path,
        created_at: file.created_at,
        user_id: file.user_id,
      });

    if (insertError) return console.error("Error restoring file:", insertError);

    const { error: deleteError } = await supabase
      .from("trash")
      .delete()
      .eq("id", file.id);

    if (deleteError) return console.error("Error removing from trash:", deleteError);

    fetchTrashFiles();
  };

  const deletePermanently = async (fileId: string) => {
    const { error } = await supabase
      .from("trash")
      .delete()
      .eq("id", fileId);

    if (error) return console.error("Error deleting permanently:", error);

    fetchTrashFiles();
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Topbar
          searchValue=""
          setSearchValue={() => {}}
          onUploadFile={() => {}}
          onUploadFolder={() => {}}
          onLogout={async () => {
            await supabase.auth.signOut();
            window.location.href = "/login";
          }}
        />
        <div className="p-6 overflow-auto">
          <h1 className="text-2xl font-bold mb-6">Trash</h1>

          {loading ? (
            <p>Loading...</p>
          ) : trashFiles.length === 0 ? (
            <p>No files in trash.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {trashFiles.map((file) => (
                <div
                  key={file.id}
                  className="bg-white rounded-2xl shadow p-5 flex flex-col justify-between hover:shadow-lg transition"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <FileText className="w-8 h-8 text-blue-500" />
                    <div>
                      <p className="font-semibold truncate">{file.name}</p>
                      <p className="text-sm text-gray-500 truncate">{file.type}</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-400 mb-4">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>

                  <div className="flex justify-between gap-2">
                    <button
                      onClick={() => restoreFile(file)}
                      className="flex-1 bg-green-500 text-white px-3 py-2 rounded-xl hover:bg-green-600 flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" /> Restore
                    </button>
                    <button
                      onClick={() => deletePermanently(file.id)}
                      className="flex-1 bg-red-500 text-white px-3 py-2 rounded-xl hover:bg-red-600 flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
