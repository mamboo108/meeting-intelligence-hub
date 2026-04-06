"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileDown, Calendar, Users, FileText, ArrowRight, Loader2, PlayCircle, BarChart3, CheckSquare, X } from "lucide-react";

export default function Home() {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick anonymous session helper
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

  useEffect(() => {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const sessionId = getSessionId();
    fetch(`${API_BASE_URL}/api/meetings?session_id=${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        setMeetings(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch meetings", err);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if(confirm("Permanently delete this meeting analysis?")) {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        await fetch(`${API_BASE_URL}/api/meetings/${id}`, { method: 'DELETE' });
        setMeetings(prev => prev.filter(m => m.id !== id));
      } catch (err) {
        console.error("Failed to delete", err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b-4 border-black bg-white p-4">
        <div className="container mx-auto max-w-7xl flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-[#D02020] border-2 border-black mix-blend-multiply" />
              <div className="w-8 h-8 rounded-none bg-[#1040C0] border-2 border-black mix-blend-multiply" />
              <div className="w-8 h-8 bg-[#F0C020] border-2 border-black clip-triangle mix-blend-multiply flex [clip-path:polygon(50%_0%,0%_100%,100%_100%)]" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter uppercase ml-2">The Hub</h1>
          </div>
          <Link href="/upload">
            <Button variant="primary">Upload Meeting</Button>
          </Link>
        </div>
      </nav>

      <main className="container mx-auto max-w-7xl py-12 px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-4 border-black bg-[#1040C0] text-white shadow-[8px_8px_0_0_#000000] p-8 lg:p-16">
          <div className="space-y-6">
            <h2 className="text-bauhaus-display">Meeting Intelligence</h2>
            <p className="text-xl font-medium tracking-wide border-l-4 border-white pl-4">
              Stop asking "what happened?". Turn hours of audio into decisions, action items, and clear insights in seconds.
            </p>
            <div className="pt-4">
              <Link href="/upload">
                <Button variant="yellow" size="lg" className="text-black">
                  Get Started <ArrowRight className="w-6 h-6 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative hidden lg:flex justify-center items-center">
            {/* Geometric Art */}
            <div className="absolute w-48 h-48 bg-[#D02020] rounded-full border-4 border-black z-10 -ml-24 shadow-[8px_8px_0_0_black]" />
            <div className="absolute w-40 h-40 bg-[#F0C020] border-4 border-black z-20 rotate-12 shadow-[8px_8px_0_0_black]" />
            <div className="absolute w-32 h-32 bg-white border-4 border-black z-30 mt-32 ml-32 shadow-[8px_8px_0_0_black]" />
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 border-b-4 border-black pb-4">
            <div className="w-6 h-6 bg-[#D02020] rounded-none border-2 border-black" />
            <h3 className="text-3xl font-black uppercase">Recent Analysis</h3>
          </div>

          {loading ? (
            <div className="h-40 flex items-center justify-center border-4 border-black bg-white">
              <Loader2 className="w-12 h-12 animate-spin text-black" />
            </div>
          ) : meetings.length === 0 ? (
            <Card className="p-12 text-center bg-[#F0C020] border-black">
              <h4 className="text-2xl font-bold uppercase mb-4 text-black">No Meetings Yet</h4>
              <p className="mb-6 font-medium text-black">Upload a transcript to see the magic happen.</p>
              <Link href="/upload">
                <Button variant="primary">Upload Your First Transcript</Button>
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meetings.map((meeting) => (
                <Card 
                  key={meeting.id} 
                  decoration="triangle"
                  decorationColor="yellow"
                  className="group flex flex-col justify-between relative"
                >
                  <button 
                    onClick={(e) => handleDelete(e, meeting.id)} 
                    className="absolute z-10 top-2 right-8 bg-white border-2 border-black w-6 h-6 flex items-center justify-center hover:bg-[#D02020] hover:text-white transition-colors"
                    title="Delete meeting"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="p-6 space-y-4">
                    <h4 className="text-xl font-bold uppercase group-hover:text-[#D02020] transition-colors line-clamp-1">
                      {meeting.title}
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm font-bold uppercase overflow-hidden border-t-2 border-b-2 border-black py-3">
                      <div className="flex flex-col">
                        <span className="text-gray-500 text-xs">Words</span>
                        <span className="text-lg">{meeting.word_count.toLocaleString()}</span>
                      </div>
                      <div className="flex flex-col border-l-2 border-black pl-4">
                        <span className="text-gray-500 text-xs">Speakers</span>
                        <span className="text-lg">{meeting.speakers_detected}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="flex items-center text-sm font-medium">
                        <Calendar className="w-4 h-4 mr-2" />
                        {meeting.date_str}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-0 border-t-4 border-black">
                    <Link href={`/meeting/${meeting.id}`} className="block w-full">
                      <div className="w-full text-center bg-black text-white hover:bg-[#1040C0] transition-colors py-3 font-bold uppercase text-sm tracking-widest flex items-center justify-center">
                        View Analysis <ArrowRight className="w-4 h-4 ml-2" />
                      </div>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
