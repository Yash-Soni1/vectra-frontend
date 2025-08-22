/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { supabase } from "../lib/supabaseClient";
import { Download } from "lucide-react";
import { getFileIcon } from "@/utils/fileIcons";

interface FileItem {
  id: string;
  name: string;
  type: string;
  size: number;
  path: string;
  created_at: string;
  user_id: string;
  owner_email?: string;
}

export default function SharedPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchSharedFiles = async (userId: string) => {
    try {
      // 1️⃣ Fetch permissions where current user UUID is shared_with
      const { data: permissions, error: permError } = await supabase
        .from("permissions")
        .select("file_id, files(id, name, type, size, path, created_at, user_id)")
        .eq("shared_with", userId);

      if (permError) {
        console.error("Error fetching shared files:", permError.message);
        setFiles([]);
        setLoading(false);
        return;
      }

      if (!permissions || permissions.length === 0) {
        setFiles([]);
        setLoading(false);
        return;
      }

      // 2️⃣ Map to FileItem, filter out null files
      const sharedFiles: FileItem[] = permissions
        .filter((p: any) => p.files)
        .map((p: any) => ({ ...p.files }));

      // 3️⃣ Fetch owner emails concurrently
      const filesWithOwners = await Promise.all(
        sharedFiles.map(async (file) => {
          const { data: owner } = await supabase
            .from("profiles")
            .select("email")
            .eq("id", file.user_id)
            .single();
          return { ...file, owner_email: owner?.email || "Unknown" };
        })
      );

      setFiles(filesWithOwners);
    } catch (err: any) {
      console.error("Error in fetchSharedFiles:", err.message);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        window.location.href = "/login";
        return;
      }

      setUser(session.user);

      // ✅ Fetch user UUID from profiles
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", session.user.email)
        .single();

      if (profileError || !profile?.id) {
        console.error("Error fetching user profile:", profileError?.message);
        setLoading(false);
        return;
      }

      fetchSharedFiles(profile.id);
    };

    getUser();
  }, []);

  const handleDownload = async (file: FileItem) => {
    try {
      const { data, error } = await supabase.storage
        .from("files")
        .download(file.path);

      if (error || !data) {
        alert("Error downloading file");
        return;
      }

      const url = window.URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Download failed");
      console.error(err);
    }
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

        <main className="p-6 overflow-auto flex-1">
          <h1 className="text-2xl font-semibold mb-4">Shared with me</h1>

          {loading ? (
            <p>Loading shared files...</p>
          ) : files.length === 0 ? (
            <p className="text-center text-gray-500">No shared files yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="group relative flex flex-col items-center p-4 bg-white rounded-lg shadow hover:shadow-md transition"
                >
                  {getFileIcon(file.name)}

                  <p className="mt-2 text-center font-medium truncate w-full">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Owner: {file.owner_email}
                  </p>

                  <div className="absolute top-30 -right-8 opacity-0 group-hover:opacity-100 z-10 transition">
                    <div className="flex flex-col bg-white shadow rounded p-2 space-y-1">
                      <button
                        onClick={() => handleDownload(file)}
                        className="flex items-center gap-2 text-sm text-green-600 hover:bg-green-100 px-2 py-1 
                        rounded"
                      >
                        <Download className="h-4 w-4" /> Download
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
