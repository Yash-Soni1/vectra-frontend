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

export default function RecentPage() {
  const [uploadedFiles, setUploadedFiles] = useState<FileItem[]>([]);
  const [sharedFiles, setSharedFiles] = useState<FileItem[]>([]);
  const [, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUploadedFiles = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("files")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) {
        console.error("Error fetching uploaded files:", error.message);
        setUploadedFiles([]);
        return;
      }
      setUploadedFiles(data || []);
    } catch (err) {
      console.error(err);
      setUploadedFiles([]);
    }
  };

  const fetchSharedFiles = async (userId: string) => {
    try {
      const { data: permissions, error: permError } = await supabase
        .from("permissions")
        .select(
          "file_id, files(id, name, type, size, path, created_at, user_id)"
        )
        .eq("shared_with", userId)
        .order("created_at", { ascending: false })
        .limit(10);

      if (permError) {
        console.error("Error fetching shared files:", permError.message);
        setSharedFiles([]);
        return;
      }

      const shared: FileItem[] = (permissions || [])
        .filter((p: any) => p.files)
        .map((p: any) => ({ ...p.files }));

      // Fetch owner emails
      const filesWithOwners = await Promise.all(
        shared.map(async (file) => {
          const { data: owner } = await supabase
            .from("profiles")
            .select("email")
            .eq("id", file.user_id)
            .single();
          return { ...file, owner_email: owner?.email || "Unknown" };
        })
      );

      setSharedFiles(filesWithOwners);
    } catch (err: any) {
      console.error("Error fetching shared files:", err.message);
      setSharedFiles([]);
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

      await Promise.all([
        fetchUploadedFiles(profile.id),
        fetchSharedFiles(profile.id),
      ]);

      setLoading(false);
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
          <h1 className="text-2xl font-semibold mb-4">Recent Files</h1>

          {loading ? (
            <p>Loading recent files...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Uploaded Files */}
              <div className="border border-gray-500 rounded-lg p-4 shadow hover:shadow-md transition">
                <h2 className="text-xl font-medium mb-2">Your Uploads</h2>
                {uploadedFiles.length === 0 ? (
                  <p className="text-gray-500">No uploads yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="group relative flex flex-col items-center p-4 bg-white rounded-lg shadow hover:shadow-md transition"
                      >
                        {getFileIcon(file.name)}
                        <p className="mt-2 text-center font-medium truncate w-full">
                          {file.name}
                        </p>
                        <div className="absolute top-25 -right-8 opacity-0 group-hover:opacity-100 z-10 transition">
                          <div className="flex flex-col bg-white shadow rounded p-2 space-y-1">
                            <button
                              onClick={() => handleDownload(file)}
                              className="flex items-center gap-2 text-sm text-green-600 hover:bg-green-100 px-2 py-1 rounded"
                            >
                              <Download className="h-4 w-4" /> Download
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Shared Files */}
              <div className="border border-gray-500 rounded-lg p-4 shadow hover:shadow-md transition">
                <h2 className="text-xl font-medium mb-2">Shared with you</h2>
                {sharedFiles.length === 0 ? (
                  <p className="text-gray-500">No shared files yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {sharedFiles.map((file) => (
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
                              className="flex items-center gap-2 text-sm text-green-600 hover:bg-green-100 px-2 py-1 rounded"
                            >
                              <Download className="h-4 w-4" /> Download
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
