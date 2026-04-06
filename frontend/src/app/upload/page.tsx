"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UploadCloud, FileText, ArrowLeft, Loader2, AlertCircle } from "lucide-react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError(null);
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.txt') && !selectedFile.name.toLowerCase().endsWith('.vtt')) {
      setError("Only .txt and .vtt files are supported.");
      setFile(null);
      return;
    }
    
    setFile(selectedFile);
  };

  const getSessionId = () => {
    if (typeof window !== "undefined") {
      let sid = localStorage.getItem("hub_session_id");
      if (!sid) {
        sid = "user_" + Math.random().toString(36).substring(2, 15);
        localStorage.setItem("hub_session_id", sid);
      }
      return sid;
    }
    return "public";
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("session_id", getSessionId());

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      
      // 1. Upload and process the transcript
      const res = await fetch(`${API_BASE_URL}/api/upload/`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed. Please check the backend.");
      }

      const data = await res.json();
      const meetingId = data.meeting_id;

      // 2. Trigger background extraction for sentiment and action items
      await fetch(`${API_BASE_URL}/api/extract/${meetingId}/start`, {
        method: "POST",
      });

      // 3. Redirect to the meeting analysis page
      router.push(`/meeting/${meetingId}`);
    } catch (err: any) {
      setError(err.message || "An error occurred during upload.");
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link href="/" className="inline-flex items-center text-black font-bold uppercase tracking-wider hover:text-[#D02020] transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Dashboard
        </Link>
        
        <div className="space-y-2 pb-4 border-b-4 border-black">
          <h1 className="text-4xl lg:text-6xl font-black uppercase tracking-tight">Upload Transcript</h1>
          <p className="text-xl font-medium">Upload a plain text or WebVTT file to extract intelligence.</p>
        </div>

        <Card decoration="circle" decorationColor="red" className="p-8 lg:p-16">
          <div 
            className="border-dashed border-4 border-black p-12 text-center transition-colors bg-[#F0F0F0] hover:bg-white"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center space-y-6">
              <div className="w-24 h-24 bg-[#1040C0] text-white flex items-center justify-center border-4 border-black shadow-[8px_8px_0_0_#D02020]">
                <UploadCloud className="w-12 h-12" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-bold uppercase tracking-wide">Drag & Drop Your File Here</h3>
                <p className="font-medium text-gray-600">or click to browse from your computer</p>
                <p className="text-sm font-bold bg-[#F0C020] inline-block px-3 py-1 border-2 border-black mt-2 uppercase">
                  Supported formats: .txt, .vtt
                </p>
              </div>

              <input 
                type="file" 
                id="file-upload" 
                className="hidden" 
                accept=".txt,.vtt"
                onChange={handleFileChange}
              />
              <label htmlFor="file-upload">
                <Button variant="outline" className="mt-4 cursor-pointer" type="button" asChild>
                  <span>Browse Files</span>
                </Button>
              </label>
            </div>
          </div>
        </Card>

        {error && (
          <div className="bg-[#D02020] p-4 border-4 border-black text-white font-bold flex items-center shadow-[4px_4px_0_0_black]">
            <AlertCircle className="w-6 h-6 mr-3" />
            {error}
          </div>
        )}

        {file && (
          <div className="border-4 border-black bg-[#1040C0] p-6 text-white shadow-[8px_8px_0_0_#F0C020] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-white text-black p-3 border-2 border-black">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <p className="font-bold text-xl uppercase">{file.name}</p>
                <p className="text-sm">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
            
            <Button 
              variant="yellow" 
              size="lg" 
              onClick={handleUpload} 
              disabled={isUploading}
              className="w-full sm:w-auto"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Analyzing...
                </>
              ) : (
                "Process Transcript"
              )}
            </Button>
          </div>
        )}

      </div>
    </div>
  );
}
