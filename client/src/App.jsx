import { useState, useEffect } from "react";
import axios from "axios";

import {
  Moon,
  Sun,
  FileText,
  Upload,
  History,
  Sparkles,
  Menu,
} from "lucide-react";

function App() {

  const [text, setText] = useState("");
  const [pdf, setPdf] = useState(null);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const [darkMode, setDarkMode] = useState(true);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [history, setHistory] = useState([]);

  const [selectedModel, setSelectedModel] = useState("Default");

  useEffect(() => {

    const savedHistory = localStorage.getItem("summaryHistory");

    if (savedHistory) {

      setHistory(JSON.parse(savedHistory));

    }

  }, []);

  const handleSummarize = async () => {

    try {

      if (!text && !pdf) {

        alert("Please enter text or upload PDF");

        return;

      }

      setLoading(true);

      const formData = new FormData();

      if (pdf) {

        formData.append("pdf", pdf);

      } else {

        formData.append("text", text);

      }

      formData.append("model", selectedModel);

      const response = await axios.post(
        "http://localhost:5000/api/summarize",
        formData
      );

      setSummary(response.data.summary);

      const newHistory = [
        {
          id: Date.now(),
          title: pdf
            ? pdf.name
            : text.substring(0, 30) + "...",
          summary: response.data.summary,
        },
        ...history,
      ];

      setHistory(newHistory);

      localStorage.setItem(
        "summaryHistory",
        JSON.stringify(newHistory)
      );

    } catch (error) {

      console.log(error);

      alert("Error generating summary");

    } finally {

      setLoading(false);

    }
  };

  return (

    <div
      className={`${
        darkMode
          ? "bg-black text-white"
          : "bg-gray-100 text-black"
      } min-h-screen flex transition-all duration-300`}
    >

      {/* Sidebar */}

      <div
        className={`${
          sidebarOpen ? "w-72" : "w-20"
        } transition-all duration-300 border-r border-zinc-700 p-5`}
      >

        <div className="flex items-start justify-between mb-10 gap-3">

          <div className="w-full">

            {sidebarOpen ? (

              <div className="flex flex-col gap-4">

                {/* History Header */}

                <div className="flex items-center justify-between">

                  <h1 className="text-2xl font-bold flex items-center gap-2">

                    <History size={24} />

                    History

                  </h1>

                </div>

                {/* New Chat */}

                <button
                  onClick={() => {

                    setText("");

                    setPdf(null);

                    setSummary("");

                  }}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
                    darkMode
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "bg-black text-white hover:bg-zinc-800"
                  }`}
                >

                  <Sparkles size={18} />

                  New Chat

                </button>

              </div>

            ) : (

              <div className="flex justify-center">

                <button
                  onClick={() => setSidebarOpen(true)}
                  className={`p-2 rounded-lg transition-all ${
                    darkMode
                      ? "hover:bg-zinc-800"
                      : "hover:bg-gray-200"
                  }`}
                >

                  <Menu size={32} />

                </button>

              </div>

            )}

          </div>

          {
            sidebarOpen && (

              <button
                onClick={() => setSidebarOpen(false)}
              >

                <Menu />

              </button>

            )
          }

        </div>

        {/* History List */}

        {
          sidebarOpen && (

            <div className="space-y-4 overflow-y-auto max-h-[80vh]">

              {history.length === 0 ? (

                <p className="text-zinc-400 text-sm">

                  No history yet

                </p>

              ) : (

                history.map((item) => (

                  <div
                    key={item.id}
                    className={`group p-3 rounded-lg transition-all ${
                      darkMode
                        ? "bg-zinc-900 hover:bg-zinc-800"
                        : "bg-white hover:bg-gray-200"
                    }`}
                  >

                    <div className="flex items-start justify-between gap-2">

                      <div
                        onClick={() => setSummary(item.summary)}
                        className="cursor-pointer flex-1"
                      >

                        <p className="text-sm font-medium line-clamp-2">

                          {item.title}

                        </p>

                      </div>

                      <div className="hidden group-hover:flex items-center gap-2">

                        {/* Rename */}

                        <button
                          onClick={() => {

                            const newTitle = prompt(
                              "Enter new chat name:",
                              item.title
                            );

                            if (!newTitle) return;

                            const updatedHistory = history.map((chat) =>

                              chat.id === item.id
                                ? { ...chat, title: newTitle }
                                : chat

                            );

                            setHistory(updatedHistory);

                            localStorage.setItem(
                              "summaryHistory",
                              JSON.stringify(updatedHistory)
                            );

                          }}
                          className={`p-1 rounded transition-all ${
                            darkMode
                              ? "hover:bg-zinc-700"
                              : "hover:bg-gray-300"
                          }`}
                        >

                          ✏️

                        </button>

                        {/* Delete */}

                        <button
                          onClick={() => {

                            const confirmDelete = window.confirm(
                              "Are you sure you want to delete this chat?"
                            );

                            if (!confirmDelete) return;

                            const updatedHistory = history.filter(
                              (chat) => chat.id !== item.id
                            );

                            setHistory(updatedHistory);

                            localStorage.setItem(
                              "summaryHistory",
                              JSON.stringify(updatedHistory)
                            );

                          }}
                          className={`p-1 rounded transition-all ${
                            darkMode
                              ? "hover:bg-zinc-700"
                              : "hover:bg-gray-300"
                          }`}
                        >

                          🗑️

                        </button>

                      </div>

                    </div>

                  </div>

                ))

              )}

            </div>

          )
        }

      </div>

      {/* Main Content */}

      <div className="flex-1 p-10">

        {/* Navbar */}

        <div className="flex items-center justify-between mb-10">

          <div>

            <h1 className="text-4xl font-bold flex items-center gap-3">

              <Sparkles className="text-blue-500" />

              AI Text Summarizer

            </h1>

            <p className="text-zinc-400 mt-2">

              Summarize Text & PDF using AI

            </p>

          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-3 rounded-full transition-all ${
              darkMode
                ? "bg-zinc-900 hover:bg-zinc-800"
                : "bg-white hover:bg-gray-200"
            }`}
          >

            {darkMode ? <Sun /> : <Moon />}

          </button>

        </div>

        {/* Input Section */}

        <div
          className={`rounded-2xl p-6 border ${
            darkMode
              ? "bg-zinc-950 border-zinc-800"
              : "bg-white border-gray-300"
          }`}
        >

          {/* Model Selection */}

          <div className="flex items-center justify-between mb-5 flex-wrap gap-4">

            <div>

              <h2 className="text-lg font-semibold mb-2">

                AI Model

              </h2>

              <select
                value={selectedModel}
                onChange={(e) =>
                  setSelectedModel(e.target.value)
                }
                className={`px-6 py-3 rounded-xl outline-none transition-all ${
                  darkMode
                    ? "bg-zinc-900 text-white border border-zinc-700"
                    : "bg-gray-100 text-black border border-gray-300"
                }`}
              >

                <option>Default</option>

                <option>OpenAI GPT</option>

              </select>

            </div>

            <div
              className={`px-5 py-3 rounded-xl text-sm font-medium ${
                darkMode
                  ? "bg-zinc-900 border border-zinc-700 text-zinc-300"
                  : "bg-gray-100 border border-gray-300 text-gray-700"
              }`}
            >

              Current AI: {
                selectedModel === "Default"
                  ? "HuggingFace AI"
                  : "OpenAI GPT"
              }

            </div>

          </div>

          {/* Textarea */}

          <textarea
            rows="5"
            placeholder="Enter your text here..."
            className={`w-full p-4 rounded-xl outline-none resize-none text-base max-h-[250px] ${
              darkMode
                ? "bg-zinc-900 text-white"
                : "bg-gray-100 text-black"
            }`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          {/* Character Counter */}

          <div className="flex justify-end mt-3">

            <div
              className={`text-sm px-4 py-2 rounded-lg ${
                darkMode
                  ? "bg-zinc-900 text-zinc-400"
                  : "bg-gray-200 text-gray-700"
              }`}
            >

              {text.length.toLocaleString()}/100,000 characters

            </div>

          </div>

          {/* Upload + Button */}

          <div className="flex items-center justify-between mt-6 flex-wrap gap-4">

            <label
              className={`flex items-center gap-3 px-5 py-3 rounded-xl cursor-pointer transition-all ${
                darkMode
                  ? "bg-zinc-900 hover:bg-zinc-800"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >

              <Upload size={20} />

              <span>

                {pdf ? pdf.name : "Upload PDF"}

              </span>

              <input
                type="file"
                accept=".pdf"
                hidden
                onChange={(e) =>
                  setPdf(e.target.files[0])
                }
              />

            </label>

            <button
              onClick={handleSummarize}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-xl font-semibold transition-all"
            >

              {loading
                ? "Generating..."
                : "Summarize"}

            </button>

          </div>

        </div>

        {/* Summary Output */}

        {summary && (

          <div
            className={`mt-10 rounded-2xl p-6 border ${
              darkMode
                ? "bg-zinc-950 border-zinc-800"
                : "bg-white border-gray-300"
            }`}
          >

            <h2 className="text-3xl font-bold mb-5 flex items-center gap-2">

              <FileText />

              Summary

            </h2>

            <p className="leading-8 text-lg whitespace-pre-line">

              {summary}

            </p>

          </div>

        )}

      </div>

    </div>

  );
}

export default App;