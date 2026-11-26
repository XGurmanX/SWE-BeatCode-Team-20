import { useParams } from "react-router";
import LiteYouTubeEmbed from "react-lite-youtube-embed";
import "react-lite-youtube-embed/dist/LiteYouTubeEmbed.css";
// import { getLessonVideo } from "../../testData/lessonVideoIds";
import useVideo from "../../hooks/useVideo";
import { Spinner } from "../../components/exercise/PanelParts";


export default function Video() {
  const { unitId, lessonId } = useParams();
  const { video, status } = useVideo(unitId ?? null, lessonId ?? null)

  if (!unitId || !lessonId) return <p className="p-6 text-muted">Lesson not found.</p>;

  if (status == "Running") return <Spinner />

  if (status == "Error") return <h3>Error fetching video</h3>
 

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Header: breadcrumb + title on the left, progress + Next on the right */}


      {/* Body: the video. Scrolls if the window is short. */}
      <main className="flex-1 min-h-0 overflow-y-auto scrollbar-themed">
        <div className="max-w-5xl mx-auto p-6">
          <section className="bg-surface border border-border rounded-xl p-4">
            {video ? (
              <div className="overflow-hidden rounded-lg">
                <LiteYouTubeEmbed id={video.id} title={video.title} />
              </div>
            ) : (
              <div className="aspect-video flex items-center justify-center rounded-lg bg-bg">
                <p className="font-mono text-sm text-muted">No video for this lesson yet.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}