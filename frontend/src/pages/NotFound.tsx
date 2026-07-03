import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="panel mx-auto max-w-md p-10 text-center">
      <p className="text-6xl">🗺️</p>
      <h1 className="mt-3 text-3xl font-black">Off the Charts</h1>
      <p className="mt-2 text-ink-soft dark:text-parchment-200">
        This island isn't on any Log Pose. Even Roger never charted it.
      </p>
      <Link to="/" className="btn btn-primary mt-4">Set sail home ⚓</Link>
    </div>
  );
}
