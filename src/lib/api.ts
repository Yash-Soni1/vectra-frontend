/* eslint-disable @typescript-eslint/no-explicit-any */
// src/lib/api.ts
import { supabase } from "./supabaseClient";

const API_BASE = import.meta.env.VITE_API_URL; // e.g. "https://vectra-backend.vercel.app"

// ✅ Helper to handle API responses
async function handleResponse(res: Response) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

// ===============================
// 📌 Backend API Calls
// ===============================
export const api = {
  get: async (path: string, token?: string) => {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return handleResponse(res);
  },

  post: async (path: string, body: any, token?: string) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  },

  put: async (path: string, body: any, token?: string) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  },

  delete: async (path: string, token?: string) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return handleResponse(res);
  },
};

// ===============================
// 📌 Supabase Direct Calls
// ===============================
export const db = {
  // 🔹 Auth
  getUser: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user;
  },

  signUp: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data.user;
  },

  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data.user;
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  },

  // 🔹 Files
  getFiles: async (userId: string) => {
    const { data, error } = await supabase
      .from("files")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  uploadFile: async (path: string, file: File) => {
    const { data, error } = await supabase.storage
      .from("files")
      .upload(path, file, { upsert: false });
    if (error) throw error;
    return data;
  },

  deleteFileDirect: async (path: string) => {
    const { data, error } = await supabase.storage.from("files").remove([path]);
    if (error) throw error;
    return data;
  },
};
