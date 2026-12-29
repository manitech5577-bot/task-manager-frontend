import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import Spinner from "../components/Spinner";
import ErrorBanner from "../components/ErrorBanner";

export default function TaskListPage() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/tasks");
      setTasks(Array.isArray(data) ? data : data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await apiRequest(`/tasks/${id}`, { method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const visibleTasks =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <section>
      <div className="page-header">
        <h1>Your Tasks</h1>
        <div className="filters">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter tasks by status">
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <Link to="/tasks/new" className="btn btn-primary">+ New Task</Link>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={fetchTasks} />

      {loading ? (
        <Spinner label="Fetching tasks..." />
      ) : visibleTasks.length === 0 ? (
        <div className="card state-box">
          <p>No tasks found. Create your first task to get started.</p>
        </div>
      ) : (
        <div className="task-grid">
          {visibleTasks.map((task) => (
            <article key={task.id} className="card task-card">
              <div className="task-top">
                <Link to={`/tasks/${task.id}`} className="task-title">{task.title}</Link>
                <span className={`badge badge-${task.status}`}>{task.status}</span>
              </div>
              {task.description && <p className="muted clamp">{task.description}</p>}
              <div className="task-actions">
                <Link to={`/tasks/${task.id}`} className="btn btn-secondary btn-sm">View</Link>
                <Link to={`/tasks/${task.id}/edit`} className="btn btn-secondary btn-sm">Edit</Link>
                <button onClick={() => handleDelete(task.id)} className="btn btn-danger btn-sm">Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
