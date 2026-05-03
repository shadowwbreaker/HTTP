import { useState } from "react";
import axios from "axios";
import { useUser, SignInButton, SignOutButton } from "@clerk/nextjs";

export default function Home() {
  const { isSignedIn, user } = useUser();
  const [faceFile, setFaceFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const uploadFile = async (fileType: "face" | "video", file: File) => {
    const content_type = file.type;
    const { data } = await axios.post(
      "/api/uploads/upload-url",
      { file_type: fileType, content_type },
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );

    await axios.put(data.upload_url, file, {
      headers: { "Content-Type": content_type },
    });

    return data.file_url;
  };

  const handleGenerate = async () => {
    if (!faceFile || !videoFile) return alert("Select files first");

    const face_url = await uploadFile("face", faceFile);
    const video_url = await uploadFile("video", videoFile);

    const payload = {
      prompt: "cinematic portrait",
      negative_prompt: "blurry, artifacts",
      face_image_url: face_url,
      source_video_url: video_url,
      generation: {
        resolution: 720,
        fps: 30,
        length_seconds: 10,
        face_strength: 0.8,
        identity_preservation: 0.9,
        background_replacement: 0.3,
        motion_consistency: 0.7,
        detail_level: 0.8,
      },
    };

    const res = await axios.post("/api/jobs/generate", payload, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });

    setJobId(res.data.id);
    setStatus(res.data.status);
    pollJobStatus(res.data.id);
  };

  const pollJobStatus = async (id: string) => {
    const interval = setInterval(async () => {
      const res = await axios.get(`/api/jobs/job/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setStatus(res.data.status);
      if (res.data.status === "completed") {
        setResultUrl(res.data.result_video_url);
        clearInterval(interval);
      }
      if (res.data.status === "failed") {
        clearInterval(interval);
        alert("Generation failed");
      }
    }, 3000);
  };

  if (!isSignedIn) return <SignInButton />;

  return (
    <div className="max-w-xl mx-auto mt-10 p-4">
      <h1 className="text-2xl font-bold mb-4">AI Video Generator</h1>
      <SignOutButton />
      <div className="my-4">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFaceFile(e.target.files?.[0] || null)}
        />
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
        />
      </div>
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded"
        onClick={handleGenerate}
      >
        Generate Video
      </button>
      {jobId && <p className="mt-4">Job: {jobId} Status: {status}</p>}
      {resultUrl && (
        <video controls className="mt-4 w-full">
          <source src={resultUrl} />
        </video>
      )}
    </div>
  );
}