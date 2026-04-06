"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, CheckSquare, MessageSquare, Activity, User, MessageCircle, AlertTriangle, Info, Loader2 } from "lucide-react";

export default function MeetingPage() {
  const params = useParams();
  const meetingId = params.id as string;
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [chatQuery, setChatQuery] = useState("");
  const [chatHistory, setChatHistory] = useState<{role: string, text: string}[]>([]);
  const [isChatting, setIsChatting] = useState(false);

  useEffect(() => {
    // Polling since extraction happens in background
    let interval: NodeJS.Timeout;
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    
    const fetchDetails = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/meetings/${meetingId}`);
        const result = await res.json();
        setData(result);
        if (result.extractions && Object.keys(result.extractions).length > 0) {
           setLoading(false);
           clearInterval(interval);
        }
      } catch (e) {
        console.error(e);
      }
    };
    
    fetchDetails();
    interval = setInterval(fetchDetails, 5000);
    
    return () => clearInterval(interval);
  }, [meetingId]);

  const handleChat = async () => {
    if (!chatQuery.trim()) return;
    
    const userMessage = chatQuery;
    setChatHistory(prev => [...prev, { role: "user", text: userMessage }]);
    setChatQuery("");
    setIsChatting(true);
    
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${API_BASE_URL}/api/chat/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMessage, meeting_context_ids: [meetingId] })
      });
      const data = await res.json();
      setChatHistory(prev => [...prev, { role: "bot", text: data.answer }]);
    } catch (e) {
      setChatHistory(prev => [...prev, { role: "bot", text: "Sorry, I couldn't process your request." }]);
    }
    
    setIsChatting(false);
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-16 h-16 animate-spin text-[#1040C0]" />
        <h2 className="text-3xl font-black uppercase tracking-widest text-[#1040C0]">Analyzing Meeting</h2>
        <p className="font-bold text-lg">Extracting actions, decisions & feelings...</p>
      </div>
    );
  }

  const { extractions, sentiment, title } = data;
  const actionItems = extractions?.action_items || [];
  const decisions = extractions?.decisions || [];

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-black pb-6">
          <div className="space-y-2">
            <Link href="/" className="inline-flex items-center text-black font-bold uppercase tracking-wider hover:text-[#D02020] transition-colors">
              <ArrowLeft className="w-5 h-5 mr-2" /> Back to Dashboard
            </Link>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight">{title}</h1>
            <p className="font-bold text-[#1040C0] tracking-widest uppercase">ID: {meetingId.split('-')[0]}</p>
          </div>
          
          <Button variant="outline" className="border-4 bg-[#F0C020] print:hidden" onClick={() => window.print()}>
            Export PDF
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column - Extraction */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Decisions */}
            <section>
              <div className="flex items-center gap-3 mb-6 bg-[#D02020] text-white p-3 border-4 border-black inline-flex shadow-[4px_4px_0_0_black]">
                <Info className="w-6 h-6" />
                <h3 className="text-2xl font-black uppercase">Key Decisions</h3>
              </div>
              <div className="space-y-4">
                {decisions.map((dec: any, idx: number) => (
                  <Card key={idx} className="p-6">
                    <h4 className="text-lg font-bold mb-2 uppercase text-[#1040C0] border-b-2 border-dashed border-black pb-2">Decision: {dec.decision}</h4>
                    <p className="font-medium"><strong>Reasoning:</strong> {dec.reasoning}</p>
                  </Card>
                ))}
                {decisions.length === 0 && <p className="font-bold italic text-gray-500">No decisions were extracted.</p>}
              </div>
            </section>

            {/* Action Items */}
            <section>
              <div className="flex items-center gap-3 mb-6 bg-[#1040C0] text-white p-3 border-4 border-black inline-flex shadow-[4px_4px_0_0_black]">
                <CheckSquare className="w-6 h-6" />
                <h3 className="text-2xl font-black uppercase">Action Items</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border-4 border-black bg-white shadow-[8px_8px_0_0_black]">
                  <thead className="bg-[#F0F0F0]">
                    <tr>
                      <th className="border-r-4 border-b-4 border-black p-4 font-black uppercase">Who</th>
                      <th className="border-r-4 border-b-4 border-black p-4 font-black uppercase">What</th>
                      <th className="border-b-4 border-black p-4 font-black uppercase">By When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {actionItems.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-yellow-50 transition-colors">
                        <td className="border-r-4 border-black p-4 font-bold border-b-2 border-dashed">{item.who}</td>
                        <td className="border-r-4 border-black p-4 font-medium border-b-2 border-dashed">{item.what}</td>
                        <td className="p-4 font-bold text-[#D02020] border-b-2 border-dashed">{item.by_when}</td>
                      </tr>
                    ))}
                    {actionItems.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-8 text-center font-bold">No action items found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
            
            {/* Sentiment Timeline */}
            <section>
              <div className="flex items-center gap-3 mb-6 bg-[#F0C020] text-black p-3 border-4 border-black inline-flex shadow-[4px_4px_0_0_black]">
                <Activity className="w-6 h-6" />
                <h3 className="text-2xl font-black uppercase">Sentiment & Vibe</h3>
              </div>
              <Card className="p-6">
                <h4 className="font-bold text-lg mb-2 uppercase">Chronological Flow</h4>
                
                <div className="flex flex-wrap items-center gap-4 mb-4 text-xs font-bold uppercase">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#F0C020] border border-black inline-block" /> Consensus</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#D02020] border border-black inline-block" /> Conflict</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#F0F0F0] border border-black inline-block" /> Uncertainty</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#1040C0] border border-black inline-block" /> Mixed</div>
                </div>

                <div className="flex gap-2 w-full h-12 mb-4 border-2 border-black">
                  {sentiment?.segment_sentiments?.map((seg: any, idx: number) => {
                    const v = seg.vibe.toLowerCase();
                    let bg = "bg-[#1040C0]"; // Default to Bauhaus Blue
                    if (v.includes("consensus") || v.includes("productive") || v.includes("collaborative") || v.includes("supportive") || v.includes("positive") || v.includes("agreement")) bg = "bg-[#F0C020]"; // Bauhaus Yellow
                    else if (v.includes("conflict") || v.includes("frustrated") || v.includes("negative") || v.includes("disagree") || v.includes("tension") || v.includes("directive")) bg = "bg-[#D02020]"; // Bauhaus Red
                    else if (v.includes("uncertainty") || v.includes("cautious") || v.includes("neutral")) bg = "bg-[#F0F0F0]";
                    
                    return <div key={idx} className={`flex-1 ${bg} border-r-2 border-black last:border-0`} title={seg.summary} />
                  })}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  {sentiment?.speaker_sentiments?.map((spk: any, idx: number) => (
                    <div key={idx} className="flex gap-4 items-center bg-[#F0F0F0] p-4 border-2 border-black">
                      <div className="w-10 h-10 bg-black flex items-center justify-center text-white font-bold uppercase rounded-full shrink-0">
                        {spk.speaker.substring(0,2)}
                      </div>
                      <div>
                        <p className="font-black uppercase">{spk.speaker}</p>
                        <p className="text-sm font-medium">Vibe: {spk.overall_sentiment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </section>

          </div>

          {/* Right Column - Chatbot */}
          <div className="lg:col-span-1 border-4 border-black bg-white shadow-[8px_8px_0_0_black] flex flex-col max-h-[800px] sticky top-8">
            <div className="bg-black text-white p-4 flex items-center gap-3">
              <MessageCircle className="w-6 h-6 text-[#F0C020]" />
              <h3 className="text-xl font-black uppercase">Ask The Hub</h3>
            </div>
            
            <div className="p-4 bg-[#1040C0] text-sm text-white font-medium border-b-4 border-black">
              Ask questions about this specific meeting. I have read the transcript.
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatHistory.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-3 max-w-[85%] border-2 border-black ${msg.role === "user" ? "bg-[#F0C020] text-black rounded-tl-xl rounded-bl-xl rounded-br-none" : "bg-[#F0F0F0] text-black rounded-tr-xl rounded-br-xl rounded-bl-none"} font-medium`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isChatting && (
                <div className="flex justify-start">
                  <div className="p-3 bg-[#F0F0F0] border-2 border-black rounded-tr-xl rounded-br-xl text-black flex gap-2">
                    <span className="w-2 h-2 bg-black rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-black rounded-full animate-bounce delay-75"></span>
                    <span className="w-2 h-2 bg-black rounded-full animate-bounce delay-150"></span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t-4 border-black bg-gray-50 flex gap-2">
              <input 
                type="text" 
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleChat()}
                placeholder="Why did we delay?"
                className="flex-1 border-2 border-black p-3 outline-none focus:ring-2 focus:ring-[#1040C0] font-medium"
              />
              <Button variant="primary" onClick={handleChat} disabled={isChatting}>
                <Send className="w-5 h-5 text-white" />
              </Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
