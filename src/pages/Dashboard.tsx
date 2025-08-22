/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import {
  Folder,
  Download,
  Trash2,
  Share2,
  Link,
  Mail,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { v4 as uuidv4 } from "uuid";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getFileIcon } from "@/utils/fileIcons";  
import toast from "react-hot-toast";

interface FileItem {
  id: string;
  name: string;
  type: string;
  size: number;
  path: string;
  created_at: string;
}

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [shareFile, setShareFile] = useState<FileItem | null>(null);
  const [shareEmail, setShareEmail] = useState("");
  const [shareLink, setShareLink] = useState("");

  // Load user & files
  useEffect(() => {
    const fetchUserAndFiles = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      setUser(user);

      const { data, error } = await supabase
        .from("files")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) console.error(error);
      else setFiles(data || []);
      setLoading(false);
    };

    fetchUserAndFiles();
  }, []);

  // Upload file
  const handleUpload = async (file: File) => {
    if (!user) return;
    const ext = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${ext}`;
    const filePath = `${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("files")
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      alert("Upload failed: " + uploadError.message);
      return;
    }

    const { error: dbError } = await supabase.from("files").insert([
      {
        user_id: user.id,
        name: file.name,
        path: filePath,
        size: file.size,
        type: file.type,
      },
    ]);

    if (dbError) {
      alert("DB insert failed: " + dbError.message);
      return;
    }

    const { data } = await supabase
      .from("files")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setFiles(data || []);
  };

  // Direct download
  const handleDownload = async (file: FileItem) => {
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
  };

  // Move to Trash
  const moveToTrash = async (file: FileItem) => {
    if (!user) return;
    const { error } = await supabase.from("trash").insert([
      {
        file_id: file.id,
        user_id: user.id,
        name: file.name,
        path: file.path,
        size: file.size,
        type: file.type,
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      alert("Error moving file to trash: " + error.message);
      return;
    }

    // Remove from main files table
    await supabase.from("files").delete().eq("id", file.id);
    setFiles(files.filter((f) => f.id !== file.id));

  };

  // Share modal
  const handleShare = (file: FileItem) => {
    setShareFile(file);
    setShareEmail("");
    setShareLink("");
  };

  const generateShareLink = async () => {
    if (!shareFile) return;

    const { data, error } = await supabase.storage
      .from("files")
      .createSignedUrl(shareFile.path, 60 * 60 * 24);

    if (error || !data) {
      alert("Error generating link");
      return;
    }
    setShareLink(data.signedUrl);
  };

  const shareWithEmail = async () => {
    if (!shareFile || !shareEmail) return;

    const { data: users, error: userError } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", shareEmail)
      .single();

    if (userError || !users) {
      alert("User not found: " + shareEmail);
      return;
    }

    const sharedUserId = users.id;

    const { error } = await supabase.from("permissions").insert([
      {
        file_id: shareFile.id,
        shared_with: sharedUserId,
        access: "view",
      },
    ]);

    if (error) {
      alert("Error sharing: " + error.message);
      return;
    }

    toast.success("Shared Successfully")
    setShareEmail("");
  };

  // Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar
          searchValue={search}
          setSearchValue={setSearch}
          onUploadFile={(file) => handleUpload(file)}
          onUploadFolder={(files) => {
            Array.from(files).forEach((file) => handleUpload(file));
          }}
          onLogout={handleLogout}
        />

        <main className="p-6 overflow-auto flex-1">
          <h1 className="text-2xl font-semibold mb-4">
            Welcome back, {user?.email}
          </h1>

          {loading ? (
            <p>Loading files...</p>
          ) : filteredFiles.length === 0 ? (
            <p className="text-center text-gray-500">No files found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className="group relative flex flex-col items-center p-4 bg-white rounded-lg shadow hover:shadow-md transition"
                >
                  {file.type.includes("folder") ? (
                    <Folder className="h-12 w-12 text-yellow-400" />
                  ) : (
                    getFileIcon(file.name)
                  )}

                  <p className="mt-2 text-center font-medium truncate w-full">
                    {file.name}
                  </p>

                  <div className="absolute top-14 -right-6 opacity-0 group-hover:opacity-100 z-10 transition">
                    <div className="flex flex-col bg-white shadow rounded p-2 space-y-1">
                      <button
                        onClick={() => handleDownload(file)}
                        className="flex items-center gap-2 text-sm text-green-600 hover:bg-green-100 px-2 py-1 rounded"
                      >
                        <Download className="h-4 w-4" /> Download
                      </button>
                      <button
                        onClick={() => moveToTrash(file)}
                        className="flex items-center gap-2 text-sm hover:bg-red-100 px-2 py-1 rounded text-red-600"
                      >
                        <Trash2 className="h-4 w-4" /> Delete
                      </button>
                      <button
                        onClick={() => handleShare(file)}
                        className="flex items-center gap-2 text-sm text-blue-600 hover:bg-blue-100 px-2 py-1 rounded"
                      >
                        <Share2 className="h-4 w-4" /> Share
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Share Dialog */}
      <Dialog open={!!shareFile} onOpenChange={() => setShareFile(null)}>
        <DialogContent className="bg-blue-50 border border-blue-300">
          <DialogHeader>
            <DialogTitle className="text-blue-700 font-semibold">
              Share {shareFile?.name}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Enter email"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                className="border-blue-200 focus:ring-blue-400"
              />
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={shareWithEmail}
              >
                <Mail className="h-4 w-4 mr-1" /> Share
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="border-blue-400 text-blue-600 hover:bg-blue-100"
                onClick={generateShareLink}
              >
                <Link className="h-4 w-4 mr-1" /> Create Link
              </Button>
              {shareLink && (
                <Input
                  readOnly
                  value={shareLink}
                  className="bg-gray-100 cursor-pointer"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
