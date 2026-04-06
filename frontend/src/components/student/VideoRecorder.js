import React, { useState, useRef, useCallback, useEffect } from "react";
import { uploadVideo, saveResponse } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Video, Square, Upload, Play, RotateCcw, CheckCircle2 } from "lucide-react";

export default function VideoRecorder({ screenId, bloc, theme, saved, onSave, saving }) {
  const [mode, setMode] = useState(null); // null, 'record', 'upload'
  const [recording, setRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState(saved || "");
  const [timer, setTimer] = useState(60);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = useCallback(async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const file = new File([blob], `video_${screenId}.webm`, { type: "video/webm" });
        await handleUpload(file);
      };

      mediaRecorder.start();
      setRecording(true);
      setTimer(60);

      timerRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            mediaRecorder.stop();
            setRecording(false);
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError("Impossible d'accéder à la caméra. Vérifie les permissions du navigateur.");
    }
  }, [screenId]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [recording]);

  const handleUpload = async (file) => {
    setUploading(true);
    setError("");
    try {
      const res = await uploadVideo(screenId, file);
      const url = res.data.url;
      setVideoUrl(url);
      await onSave(screenId, bloc, theme, "video", url);
    } catch (err) {
      setError("Erreur lors de l'upload. Réessaie.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      setError("Fichier trop lourd (max 100 Mo).");
      return;
    }
    await handleUpload(file);
  };

  const resetVideo = () => {
    setVideoUrl("");
    setMode(null);
    setTimer(60);
  };

  // Already saved
  if (videoUrl && !recording) {
    const fullUrl = videoUrl.startsWith("http") ? videoUrl : `${process.env.REACT_APP_BACKEND_URL}${videoUrl}`;
    return (
      <div className="space-y-4" data-testid="video-saved">
        <div className="flex items-center gap-2 text-success text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" /> Vidéo enregistrée
        </div>
        <div className="rounded-xl overflow-hidden bg-black">
          <video src={fullUrl} controls className="w-full max-h-[300px]" />
        </div>
        <Button
          data-testid="video-redo-btn"
          variant="outline"
          onClick={resetVideo}
          className="rounded-full border-slate-200 text-sm"
        >
          <RotateCcw className="w-4 h-4 mr-1" /> Refaire la vidéo
        </Button>
      </div>
    );
  }

  // Mode selection
  if (!mode) {
    return (
      <div className="space-y-3" data-testid="video-mode-select">
        <div className="grid grid-cols-2 gap-3">
          <button
            data-testid="video-record-mode"
            onClick={() => setMode("record")}
            className="p-6 rounded-xl border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center gap-2"
          >
            <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
              <Video className="w-6 h-6 text-secondary" />
            </div>
            <span className="text-sm font-medium text-heading">Enregistrer</span>
            <span className="text-xs text-muted">Avec ta webcam</span>
          </button>
          <button
            data-testid="video-upload-mode"
            onClick={() => setMode("upload")}
            className="p-6 rounded-xl border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center gap-2"
          >
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <span className="text-sm font-medium text-heading">Uploader</span>
            <span className="text-xs text-muted">Depuis ton appareil</span>
          </button>
        </div>
        {error && <p className="text-secondary text-sm">{error}</p>}
      </div>
    );
  }

  // Upload mode
  if (mode === "upload") {
    return (
      <div className="space-y-4" data-testid="video-upload-panel">
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
        >
          <Upload className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-sm font-medium text-heading">Clique ici pour choisir ta vidéo</p>
          <p className="text-xs text-muted mt-1">Max 60 secondes, formats : MP4, WebM, MOV</p>
        </div>
        {uploading && <p className="text-primary text-sm text-center animate-pulse">Upload en cours...</p>}
        {error && <p className="text-secondary text-sm">{error}</p>}
        <Button variant="outline" onClick={() => setMode(null)} className="rounded-full border-slate-200 text-sm">
          Retour
        </Button>
      </div>
    );
  }

  // Record mode
  return (
    <div className="space-y-4" data-testid="video-record-panel">
      <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video">
        <video ref={videoRef} muted className="w-full h-full object-cover" />
        {recording && (
          <div className="absolute top-3 right-3 bg-secondary text-white text-sm font-mono font-bold px-3 py-1.5 rounded-full flex items-center gap-2">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            {timer}s
          </div>
        )}
      </div>
      <div className="flex gap-3 justify-center">
        {!recording ? (
          <Button
            data-testid="video-record-start"
            onClick={startRecording}
            className="rounded-full bg-secondary hover:bg-secondary-hover text-white px-8 py-6"
          >
            <Video className="w-5 h-5 mr-2" /> Enregistrer ma vidéo
          </Button>
        ) : (
          <Button
            data-testid="video-record-stop"
            onClick={stopRecording}
            className="rounded-full bg-slate-800 hover:bg-slate-700 text-white px-8 py-6"
          >
            <Square className="w-5 h-5 mr-2" /> Arrêter ({timer}s)
          </Button>
        )}
      </div>
      {uploading && <p className="text-primary text-sm text-center animate-pulse">Enregistrement en cours...</p>}
      {error && <p className="text-secondary text-sm text-center">{error}</p>}
      {!recording && (
        <Button variant="outline" onClick={() => setMode(null)} className="rounded-full border-slate-200 text-sm mx-auto block">
          Retour
        </Button>
      )}
    </div>
  );
}
