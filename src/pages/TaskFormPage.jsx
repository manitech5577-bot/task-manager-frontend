import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import Spinner from "../components/Spinner";
import ErrorBanner from "../components/ErrorBanner";

export default function TaskFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    const loadTask = async () => {
      try {
        const data = await apiRequest(`/tasks/${id}`);
        const t = data.task || data;
        setTitle(t.title || "");
        setDescription(t.description || "");
        setStatus(t.status || "pending");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadTask();
  }, [id, isEdit]);

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = "Title is required.";
    else if (title.trim().length < 3) errs.title = "Title must be at least 3 characters.";
    if (description.length > 500) errs.description = "Description cannot exceed 500 characters.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
      };
      if (isEdit) {
        await apiRequest(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(payload) });
        navigate(`/tasks/${id}`);
      } else {
        await apiRequest("/tasks", { method: "POST", body: JSON.stringify(payload) });
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading task form..." />;

  return (
    <section className="card form-card">
      <h1>{isEdit ? "Edit Task" : "Create New Task"}</h1>
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Title *
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Implement API integration tests"
          />
          {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
        </label>

        <label>
          Description
          <textarea
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional task details..."
          />
          {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
        </label>

        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        <div className="task-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Saving..." : isEdit ? "Update Task" : "Create Task"}
          </button>
          <Link to={isEdit ? `/tasks/${id}` : "/"} className="btn btn-secondary">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
