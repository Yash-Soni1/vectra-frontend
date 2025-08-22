import {
  FileText,
  FileImage,
  FileSpreadsheet,
  FileType,
  FileArchive,
  FileCode,
  File,
} from "lucide-react";

export function getFileIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();

  switch (ext) {
    case "pdf":
      return <FileType className="h-12 w-12 text-red-500" />; // PDF
    case "doc":
    case "docx":
      return <FileText className="h-12 w-12 text-blue-600" />; // Word
    case "xls":
    case "xlsx":
      return <FileSpreadsheet className="h-12 w-12 text-green-600" />; // Excel
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
      return <FileImage className="h-12 w-12 text-purple-500" />; // Images
    case "zip":
    case "rar":
      return <FileArchive className="h-12 w-12 text-yellow-600" />; // Archives
    case "js":
    case "ts":
    case "tsx":
    case "py":
      return <FileCode className="h-12 w-12 text-gray-600" />; // Code files
    case "txt":
      return <FileText className="h-12 w-12 text-gray-500" />; // Text
    default:
      return <File className="h-12 w-12 text-gray-400" />; // Default
  }
}
