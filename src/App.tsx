import { useState, useRef, ChangeEvent } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Camera, Upload, Leaf, Droplets, Sun, Bug, Info, Loader2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface FlowerInfo {
  name: string;
  careGuide: string;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [flowerInfo, setFlowerInfo] = useState<FlowerInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        analyzeFlower(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeFlower = async (base64Image: string) => {
    setLoading(true);
    setError(null);
    setFlowerInfo(null);

    try {
      const model = "gemini-3-flash-preview";
      const prompt = `Identify this flower and provide a comprehensive care guide. 
      Include sections for:
      - Common Name and Scientific Name
      - Watering frequency and soil requirements
      - Sunlight needs (Full sun vs. Shade)
      - Common pests to watch out for
      - Fun facts about the flower's origin
      Format the response in clear Markdown.`;

      const imagePart = {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Image.split(',')[1],
        },
      };

      const response = await ai.models.generateContent({
        model,
        contents: [{ parts: [imagePart, { text: prompt }] }],
      });

      const text = response.text;
      if (text) {
        setFlowerInfo({
          name: "Flower Identified",
          careGuide: text,
        });
      } else {
        throw new Error("No response from AI");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to identify the flower. Please try a clearer photo.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setFlowerInfo(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans selection:bg-[#5A5A40] selection:text-white">
      {/* Header */}
      <header className="p-6 md:p-10 flex justify-between items-center border-b border-[#1A1A1A]/10">
        <div className="flex items-center gap-2">
          <Leaf className="w-6 h-6 text-[#5A5A40]" />
          <h1 className="text-xl font-serif italic tracking-tight">AI Botanist</h1>
        </div>
        <button 
          onClick={reset}
          className="text-sm uppercase tracking-widest opacity-50 hover:opacity-100 transition-opacity flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Reset
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-12">
        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12 text-center py-20"
            >
              <div className="space-y-4">
                <h2 className="text-5xl md:text-7xl font-serif font-light leading-tight">
                  Discover the <span className="italic">secret life</span> of your plants.
                </h2>
                <p className="text-lg text-[#1A1A1A]/60 max-w-xl mx-auto">
                  Upload a photo of any flower to identify its species and unlock a personalized care guide.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative px-8 py-4 bg-[#5A5A40] text-white rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 flex items-center gap-3"
                >
                  <Upload className="w-5 h-5" />
                  <span className="font-medium">Upload Photo</span>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </button>
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-8 py-4 border border-[#1A1A1A]/20 rounded-full hover:bg-[#1A1A1A]/5 transition-colors flex items-center gap-3"
                >
                  <Camera className="w-5 h-5" />
                  <span>Take a Picture</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-12"
            >
              {/* Image Preview */}
              <div className="space-y-6">
                <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-white">
                  <img 
                    src={image} 
                    alt="Uploaded flower" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {loading && (
                  <div className="flex items-center gap-3 text-[#5A5A40] font-medium animate-pulse">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing your botanical specimen...
                  </div>
                )}
                {error && (
                  <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 flex items-start gap-3">
                    <Info className="w-5 h-5 shrink-0 mt-0.5" />
                    <p>{error}</p>
                  </div>
                )}
              </div>

              {/* Care Guide Content */}
              <div className="space-y-8">
                {flowerInfo ? (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="prose prose-sm prose-stone max-w-none"
                  >
                    <div className="markdown-body">
                      <Markdown>{flowerInfo.careGuide}</Markdown>
                    </div>
                  </motion.div>
                ) : !loading && !error && (
                  <div className="h-full flex items-center justify-center text-[#1A1A1A]/30 italic">
                    Waiting for analysis...
                  </div>
                )}

                {flowerInfo && (
                  <div className="grid grid-cols-2 gap-4 pt-8 border-t border-[#1A1A1A]/10">
                    <div className="p-4 bg-white rounded-2xl space-y-1">
                      <Droplets className="w-4 h-4 text-blue-500" />
                      <p className="text-xs uppercase tracking-tighter opacity-50">Watering</p>
                      <p className="text-sm font-medium">See Guide</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl space-y-1">
                      <Sun className="w-4 h-4 text-orange-400" />
                      <p className="text-xs uppercase tracking-tighter opacity-50">Light</p>
                      <p className="text-sm font-medium">See Guide</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl space-y-1">
                      <Bug className="w-4 h-4 text-red-400" />
                      <p className="text-xs uppercase tracking-tighter opacity-50">Pests</p>
                      <p className="text-sm font-medium">See Guide</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl space-y-1">
                      <Info className="w-4 h-4 text-[#5A5A40]" />
                      <p className="text-xs uppercase tracking-tighter opacity-50">Origin</p>
                      <p className="text-sm font-medium">See Guide</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 p-10 border-t border-[#1A1A1A]/10 text-center">
        <p className="text-xs uppercase tracking-[0.2em] opacity-30">
          Powered by Gemini AI & Nature's Intelligence
        </p>
      </footer>
    </div>
  );
}
