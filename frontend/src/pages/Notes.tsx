import { useState, useEffect, FormEvent } from 'react';
import axios from 'axios';
import { FileText, Upload, Sparkles, MessageSquare } from 'lucide-react';

interface PDF {
  id: number;
  filename: string; // Added id to match backend response structure
  uploaded_at: string;
}

export const Notes = () => {
  const [pdfs, setPdfs] = useState<PDF[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [selectedPdf, setSelectedPdf] = useState<string>('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loadingAnswer, setLoadingAnswer] = useState(false);

  useEffect(() => {
    fetchPDFs();
  }, []);

  const fetchPDFs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/pdfs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPdfs(response.data.pdfs || []); // Adjusted to match {pdfs: [...]}
    } catch (err) {
      console.error('Failed to fetch PDFs:', err);
    }
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${import.meta.env.VITE_API_URL}/upload_pdf`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      setSelectedFile(null);
      fetchPDFs();
    } catch (err) {
      console.error('Failed to upload PDF:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSummarize = async (filename: string) => {
    setLoadingSummary(true);
    setSelectedPdf(filename);
    setSummary('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/summarize_pdf`,
        { filename },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSummary(response.data.summary || response.data.message || 'No summary available');
    } catch (err) {
      console.error('Failed to summarize PDF:', err);
      setSummary('Failed to generate summary');
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleAskQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoadingAnswer(true);
    setAnswer('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/ask_text`,
        { question }, // Fixed: Use 'question' to match QueryRequest model
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAnswer(response.data.answer || 'No answer available');
    } catch (err) {
      console.error('Failed to get answer:', err);
      setAnswer('Failed to get answer');
    } finally {
      setLoadingAnswer(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <FileText className="w-10 h-10 text-green-500" />
          <h1 className="text-4xl font-bold gradient-text">Study Notes</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="glass-card p-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Upload className="w-6 h-6 text-blue-500" />
              Upload PDF
            </h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-blue-500/50 transition-colors duration-200">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="pdf-upload"
                />
                <label htmlFor="pdf-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedFile ? selectedFile.name : 'Click to select PDF file'}
                  </p>
                </label>
              </div>
              <button
                type="submit"
                disabled={!selectedFile || uploading}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-white font-semibold hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Uploading...' : 'Upload PDF'}
              </button>
            </form>
          </div>

          <div className="glass-card p-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-pink-500" />
              Ask a Question
            </h2>
            <form onSubmit={handleAskQuestion} className="space-y-4">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Type your question here..."
                className="w-full px-4 py-3 rounded-lg glass-card focus:outline-none focus:ring-2 focus:ring-pink-500 min-h-[120px] resize-none"
              />
              <button
                type="submit"
                disabled={!question.trim() || loadingAnswer}
                className="w-full py-3 px-4 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg text-white font-semibold hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingAnswer ? 'Getting answer...' : 'Ask Question'}
              </button>
            </form>
            {answer && (
              <div className="mt-4 p-4 glass-card rounded-lg">
                <h3 className="font-semibold mb-2">Answer:</h3>
                <p className="text-gray-700 dark:text-gray-300">{answer}</p>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Your PDFs</h2>
          {pdfs.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">
              No PDFs uploaded yet
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pdfs.map((pdf, index) => (
                <div
                  key={index}
                  className="glass-card p-4 hover:scale-[1.02] transition-all duration-200"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <FileText className="w-6 h-6 text-green-500" />
                    <span className="font-medium flex-1 truncate">{pdf.filename}</span>
                  </div>
                  <button
                    onClick={() => handleSummarize(pdf.filename)}
                    disabled={loadingSummary && selectedPdf === pdf.filename}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg text-white font-semibold hover:scale-105 transition-all duration-200 disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    {loadingSummary && selectedPdf === pdf.filename ? 'Summarizing...' : 'Summarize'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {summary && (
          <div className="glass-card p-6 animate-fade-in">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              Summary of {selectedPdf}
            </h2>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{summary}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};