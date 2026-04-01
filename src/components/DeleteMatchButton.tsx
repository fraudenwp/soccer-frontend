"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteMatch } from "src/actions/matches";

interface Props {
  matchId: number;
}

export function DeleteMatchButton({ matchId }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteMatch(matchId);
      router.refresh();
    } catch (err) {
      console.error(err);
      setLoading(false);
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">Emin misin?</span>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="rounded px-2 py-0.5 text-xs font-medium bg-red-600 text-white hover:bg-red-500 disabled:opacity-50"
        >
          {loading ? "Siliniyor…" : "Evet, sil"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={loading}
          className="rounded px-2 py-0.5 text-xs font-medium text-gray-400 hover:text-white"
        >
          İptal
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="rounded p-1 text-gray-600 transition-colors hover:text-red-400"
      title="Maçı sil"
    >
      <TrashIcon />
    </button>
  );
}

function TrashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
