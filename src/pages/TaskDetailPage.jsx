import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import Spinner from "../components/Spinner";
import ErrorBanner from "../components/ErrorBanner";

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTask = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest(`/tasks/${id}`);
        setTask(data.task || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadTask();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this task permanently?")) return;
    try {
      await apiRequest(`/tasks/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <Spinner label="Loading task details..." />;
  if (error) return <ErrorBanner message={error} />;
  if (!task) return <div className="card state-box"><p>Task not found.</p></div>;

  return (
    <article className="card detail-card">
      <div className="task-top">
        <h1>{task.title}</h1>
        <span className={`badge badge-${task.status}`}>{task.status}</span>
      </div>
      <p className="detail-body">{task.description || "No description provided."}</p>
      <div className="task-actions">
        <Link to={`/tasks/${task.id}/edit`} className="btn btn-primary">Edit Task</Link>
        <button onClick={handleDelete} className="btn btn-danger">Delete</button>
        <Link to="/" className="btn btn-secondary">Back to List</Link>
      </div>
    </article>
  );
}
