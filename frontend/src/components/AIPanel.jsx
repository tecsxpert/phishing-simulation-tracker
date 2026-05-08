import { useState, useRef } from "react";
import api from "../services/api";

const MAX_CHARS = 500;

export default function AIPanel() {
  const [input, setInput]       = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const textareaRef             = useRef(null);

  const handleAsk = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setResponse(null);
    setError(null);
    try {
      const res = await api.post("/ai", { prompt: input.trim() });
      setResponse(res.data.response || "No response received.");
    } catch {
      setError("Failed to reach the AI endpoint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleAsk();
    }
  };

  const charsLeft = MAX_CHARS - input.length;
  const counterClass =
    charsLeft < 50
      ? "absolute bottom-2 right-3 text-xs text-red-400"
      : "absolute bottom-2 right-3 text-xs text-gray-400";

  return (
    <div className="border rounded shadow-sm bg-white p-5">
      <h2 className="font-bold text-lg mb-3">AI Assistant</h2>

      <div className="relative">
        <textarea
          ref={textareaRef}
          className="border w-full p-3 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-50"
          placeholder="Ask something... (Ctrl+Enter to submit)"
          rows={3}
          maxLength={MAX_CHARS}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <span className={counterClass}>{charsLeft}</span>
      </div>

      <div className="flex items-center gap-3 mt-3">
        <button
          onClick={handleAsk}
          disabled={loading || !input.trim()}
          className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded disabled:opacity-50 transition-colors"
        >
          {loading ? "Thinking..." : "Ask AI"}
        </button>
        {(response || error) && !loading && (
          <button
            onClick={() => { setResponse(null); setError(null); setInput(""); }}
            className="text-sm text-gray-400 hover:text-gray-600 underline"
          >
            Clear
          </button>
        )}
      </div>

      {loading && (
        <div className="mt-4 flex items-center gap-3 text-blue-500">
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-200 border-t-blue-500" />
          <span className="text-sm">Processing your request...</span>
        </div>
      )}

      {error && !loading && (
        <div className="mt-4 p-3 rounded bg-red-50 border border-red-200 text-red-600 text-sm">
          {error}
        </div>
      )}

      {response && !loading && (
        <div className="mt-4 rounded border border-blue-100 bg-blue-50 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 border-b border-blue-200">
            <span className="text-sm font-semibold text-blue-800">AI Response</span>
          </div>
          <div className="p-4">
            {response.split("\n\n").map((para, i) => (
              <p
                key={i}
                className="text-gray-800 text-sm leading-relaxed mb-2 last:mb-0 whitespace-pre-wrap"
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}