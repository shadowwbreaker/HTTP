import { useEffect, useState } from "react";
import axios from "axios";
import { useUser, SignInButton } from "@clerk/nextjs";

interface Job {
  id: string;
  status: string;
  result_video_url?: string;
}

export default function History() {
  const { isSignedIn } = useUser();
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    if (!isSignedIn) return;
    const fetchHistory = async () => {
      const res = await axios.get("/api/jobs/history", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setJobs(res.data);
    };
    fetchHistory();
  }, [isSignedIn]);

  if (!isSignedIn) return <SignInButton />;

  return (
    <div className="max-w-xl mx-auto mt-10 p-4">
      <h1 className="text-2xl font-bold mb-4">History</h1>
      {jobs.map((job) => (
        <div key={job.id} className="border p-2 mb-2 rounded">
          <p>Job: {job.id}</p>
          <p>Status: {job.status}</p>
          {job.result_video_url && (
            <video controls className="mt-2 w-full">
              <source src={job.result_video_url} />
            </video>
          )}
        </div>
      ))}
    </div>
  );
}