import { Eye, KeyRound, Pencil, Trash2 } from "lucide-react";

export default function CredentialCard({ credential, onView, onEdit, onDelete }) {
  const title = credential.title || "Untitled Credential";
  const username = credential.username || "No username";
  const category = credential.category || "OTHER";

  return (
    <article className="surface group p-5 transition hover:-translate-y-0.5 hover:border-slate-700">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <KeyRound size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-100">{title}</h3>
            <p className="truncate text-sm text-slate-500">{username}</p>
          </div>
        </div>
        <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-400">
          {category}
        </span>
      </div>

      <div className="mt-5 rounded-xl bg-slate-950 px-3 py-3 text-sm text-slate-500">
        Password: <span className="tracking-[0.25em] text-slate-600">••••••••</span>
      </div>

      <div className="mt-4 flex gap-2">
        <button className="secondary-btn flex-1 py-2.5" onClick={() => onView(credential)}>
          <Eye size={16} /> View
        </button>
        <button
          className="rounded-xl border border-slate-700 p-2.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          onClick={() => onEdit(credential)}
          title="Edit"
        >
          <Pencil size={16} />
        </button>
        <button
          className="rounded-xl border border-slate-700 p-2.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
          onClick={() => onDelete(credential)}
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
