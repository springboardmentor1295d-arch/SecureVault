import { useEffect, useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { createCredential, updateCredential } from "../../api/vaultApi";

const categories = [
  "PERSONAL",
  "WORK",
  "DEVELOPMENT",
  "SOCIAL",
  "BANKING",
  "ENTERTAINMENT",
  "OTHER"
];

const initialForm = {
  title: "",
  username: "",
  password: "",
  website: "",
  category: "PERSONAL",
  notes: ""
};

export default function CredentialForm({
  credential = null,
  onSuccess,
  onClose
}) {
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditMode = Boolean(credential);

  useEffect(() => {
    if (credential) {
      setForm({
        title: credential.title || "",
        username: credential.username || "",
        password: credential.password || "",
        website: credential.website || "",
        category: credential.category || "PERSONAL",
        notes: credential.notes || ""
      });
    } else {
      setForm(initialForm);
    }
  }, [credential]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isEditMode) {
        await updateCredential(credential.id, form);
      } else {
        await createCredential(form);
      }

      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${isEditMode ? "update" : "create"} credential.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="surface max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-cyan-400">
              Password vault
            </p>

            <h2 className="mt-1 text-2xl font-bold text-white">
              {isEditMode ? "Edit Credential" : "Add Credential"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditMode
                ? "Update your stored credential."
                : "Store a new credential securely."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Gmail"
              required
            />

            <Field
              label="Username"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. anupam@example.com"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Password
            </label>

            <div className="relative">
              <input
                className="input pr-12"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Website"
              name="website"
              value={form.website}
              onChange={handleChange}
              placeholder="https://example.com"
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Category
              </label>

              <select
                className="input"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Notes
            </label>

            <textarea
              className="input min-h-28 resize-y"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Optional notes..."
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              className="secondary-btn"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading
                ? isEditMode
                  ? "Updating..."
                  : "Saving..."
                : isEditMode
                ? "Update Credential"
                : "Save Credential"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>

      <input
        className="input"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}