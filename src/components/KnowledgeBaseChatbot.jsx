import {
  Bot,
  FileText,
  FileUp,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useWorkspace } from '../hooks/useWorkspace';
import { apiRequest } from '../services/api';
import { Badge } from './Badge';

const INITIAL_PDF_DOCS = [
  {
    id: 'kb-pdf-1',
    name: 'Ashoka_ATS_User_Guide_v1.pdf',
    sizeLabel: '1.4 MB',
    topic: 'Recruitment & Pipeline SOP',
    uploadedAt: 'Seeded SOP',
  },
  {
    id: 'kb-pdf-2',
    name: 'Offer_Upload_&_Onboarding_Checklist.pdf',
    sizeLabel: '820 KB',
    topic: 'Offers & Onboarding Guide',
    uploadedAt: 'Seeded SOP',
  },
  {
    id: 'kb-pdf-3',
    name: 'Workspace_&_Role_Permissions_Manual.pdf',
    sizeLabel: '640 KB',
    topic: 'Internal vs Franchise',
    uploadedAt: 'Seeded SOP',
  },
];

const QUICK_PROMPTS = [
  'How can I add a new job?',
  'How to schedule an interview?',
  'How to add a candidate manually?',
  'How to start onboarding after offer?',
];

const AI_AVATAR_URL = '/images/ai-assistant-avatar.jpg';

const INITIAL_MESSAGES = [
  {
    id: 'msg-welcome',
    sender: 'bot',
    text: 'Hi! I am Asha, your Ashoka ATS AI Assistant (powered by Groq AI).\n\nAsk me anything about using the platform — adding jobs, scheduling interviews, AI screening, offers & onboarding, workspaces, or HR tips!',
    sourcePdf: 'Asha • Ashoka ATS Guide',
  },
];

function renderFormattedText(text = '') {
  const lines = String(text || '').split('\n');
  return lines.map((rawLine, lineIdx) => {
    const cleanedLine = rawLine
      .replace(/^#{1,6}\s+/, '')
      .replace(/^\s*[-*]\s+/, '• ');
    const parts = cleanedLine.split(/(\*\*[^*]+\*\*)/g);
    return (
      <span key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={partIdx}>{part.slice(2, -2)}</strong>;
          }
          return <span key={partIdx}>{part.replace(/\*\*/g, '')}</span>;
        })}
        {lineIdx < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildMockAssistantReply(query, pdfDocs) {
  const q = query.toLowerCase();
  const primaryPdf = pdfDocs[0]?.name || 'Ashoka_ATS_User_Guide_v1.pdf';

  if (q.includes('requisition') || q.includes('approve')) {
    return {
      text: '1. Open Recruitment > Jobs & Hiring from the left sidebar.\n2. Select the Manpower Requisitions tab.\n3. Open the pending requisition and click Approve, then click "Create Job from Requisition".',
      sourcePdf: primaryPdf,
    };
  }

  if (q.includes('offer') || q.includes('onboarding')) {
    return {
      text: '1. Open Recruitment > Offers & Onboarding.\n2. Click "Upload Offer", select the candidate, and upload your PDF offer letter.\n3. Click Mark Sent -> Accepted to automatically start the Onboarding checklist.',
      sourcePdf: pdfDocs[1]?.name || primaryPdf,
    };
  }

  if (q.includes('pipeline') || q.includes('stage') || q.includes('candidate')) {
    return {
      text: '1. Open Recruitment > Hiring Pipeline.\n2. Drag a candidate card to the next stage column or click Next / Details.\n3. Inside Details you can also record Selection & Approval decisions directly.',
      sourcePdf: primaryPdf,
    };
  }

  if (q.includes('workspace') || q.includes('franchise') || q.includes('internal')) {
    return {
      text: 'Use the "Switch Workspace" dropdown in the top header to switch between Ashoka Internal and External Franchise / Client. Both workspaces keep jobs, candidates, and reports strictly separated.',
      sourcePdf: pdfDocs[2]?.name || primaryPdf,
    };
  }

  return {
    text: `Here is a UI preview answer for: "${query}"\n\nOnce the AI & PDF indexing API is connected, responses will be answered directly from your ${pdfDocs.length} uploaded Knowledge Base PDF(s).`,
    sourcePdf: primaryPdf,
  };
}

export function KnowledgeBaseChatbot() {
  const { activeWorkspace } = useWorkspace();
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'pdfs'
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [thinking, setThinking] = useState(false);
  const [pdfDocs, setPdfDocs] = useState(INITIAL_PDF_DOCS);
  const [uploadNotice, setUploadNotice] = useState('');

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, thinking, isOpen]);

  const handleSendQuestion = async (questionText) => {
    const cleanText = (questionText ?? input).trim();
    if (!cleanText || thinking) return;

    const now = Date.now();
    const userMsg = { id: `msg-u-${now}`, sender: 'user', text: cleanText };
    const nextHistory = messages
      .filter((m) => m.id !== 'msg-welcome')
      .slice(-6)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    try {
      const res = await apiRequest('/ats/ai/chat', {
        method: 'POST',
        body: {
          message: cleanText,
          history: nextHistory,
          context: `Workspace: ${activeWorkspace?.name || 'Ashoka Internal'}, Current page: ${location.pathname}`,
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-b-${Date.now()}`,
          sender: 'bot',
          text: res?.reply || 'I could not generate a response right now. Please try again.',
          sourcePdf: res?.poweredBy ? `${res.poweredBy} • Ashoka ATS Guide` : 'Groq AI',
        },
      ]);
    } catch (err) {
      const fallback = buildMockAssistantReply(cleanText, pdfDocs);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-b-${Date.now()}`,
          sender: 'bot',
          text:
            err?.message && !fallback.text.startsWith('Here is a UI preview')
              ? fallback.text
              : `Unable to reach Groq AI right now (${err?.message || 'network error'}). Please try again shortly.`,
          sourcePdf: 'Fallback Guide',
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handlePdfUpload = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const newDocs = files.map((file, idx) => ({
      id: `kb-pdf-${Date.now()}-${idx}`,
      name: file.name,
      sizeLabel: formatFileSize(file.size) || 'PDF',
      topic: 'Solution PDF (UI Preview)',
      uploadedAt: 'Just now',
    }));

    setPdfDocs((prev) => [...newDocs, ...prev]);
    setUploadNotice(
      `Added ${newDocs.length} solution PDF${newDocs.length > 1 ? 's' : ''} to Knowledge Base.`,
    );
    event.target.value = '';
  };

  const handleRemovePdf = (pdfId) => {
    setPdfDocs((prev) => prev.filter((doc) => doc.id !== pdfId));
    setUploadNotice('');
  };

  return (
    <>
      {isOpen && (
        <section className="kb-panel" aria-label="ATS Knowledge Base Assistant">
          {/* Header */}
          <div className="kb-header">
            <div className="kb-header__brand">
              <div
                className="kb-header__avatar"
                style={{
                  position: 'relative',
                  padding: 0,
                  overflow: 'visible',
                  background: '#E2F3EA',
                }}
              >
                <img
                  src={AI_AVATAR_URL}
                  alt="Asha — Ashoka AI Assistant"
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    display: 'block',
                    border: '2px solid rgba(167, 243, 208, 0.85)',
                  }}
                />
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    right: -1,
                    bottom: -1,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: '#22C55E',
                    border: '2px solid #172B40',
                  }}
                />
              </div>
              <div>
                <div className="kb-header__title">Asha &middot; Ashoka AI</div>
                <div className="kb-header__sub">
                  Online &middot; HR &amp; ATS Assistant
                </div>
              </div>
            </div>

            <div className="kb-header__actions">
              <button
                type="button"
                className="kb-icon-btn"
                title="Reset chat preview"
                aria-label="Reset chat preview"
                onClick={() => setMessages(INITIAL_MESSAGES)}
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className="kb-icon-btn"
                title="Close assistant"
                aria-label="Close assistant"
                onClick={() => setIsOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="kb-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'chat'}
              className={`kb-tab ${activeTab === 'chat' ? 'kb-tab--active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              <MessageSquare size={14} />
              <span>Ask Chatbot</span>
            </button>
            {/* <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pdfs'}
              className={`kb-tab ${activeTab === 'pdfs' ? 'kb-tab--active' : ''}`}
              onClick={() => setActiveTab('pdfs')}
            >
              <FileUp size={14} />
              <span>Solution PDFs ({pdfDocs.length})</span>
            </button> */}
          </div>

          {/* Chat Assistant Tab */}
          {activeTab === 'chat' ? (
            <div className="kb-body">
              <div className="kb-messages">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`kb-msg ${msg.sender === 'user' ? 'kb-msg--user' : 'kb-msg--bot'}`}
                  >
                    <div style={{ whiteSpace: 'pre-wrap' }}>{renderFormattedText(msg.text)}</div>
                    {msg.sender === 'bot' && msg.sourcePdf && (
                      <div className="kb-msg__source">
                        <Sparkles size={11} />
                        <span>{msg.sourcePdf}</span>
                      </div>
                    )}
                  </div>
                ))}
                {thinking && (
                  <div className="kb-msg kb-msg--bot">
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Loader2 size={14} className="btn-spinner" />
                      <span>Thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="kb-prompts" aria-label="Quick help prompts">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="kb-prompt-chip"
                    disabled={thinking}
                    onClick={() => handleSendQuestion(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                className="kb-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSendQuestion();
                }}
              >
                {/* <button
                  type="button"
                  className="icon-action-btn"
                  title="Upload Solution PDF"
                  aria-label="Open Solution PDFs upload tab"
                  onClick={() => setActiveTab('pdfs')}
                >
                  <FileUp size={15} />
                </button> */}
                <input
                  type="text"
                  className="kb-composer__input"
                  placeholder={thinking ? 'Waiting for Groq AI...' : 'Ask where you are stuck in ATS...'}
                  value={input}
                  disabled={thinking}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="kb-send-btn"
                  aria-label="Send message"
                  title="Send message"
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          ) : (
            /* Knowledge Base PDFs Tab */
            <div className="kb-body">
              <div className="kb-pdf-tab">
                <label htmlFor="kb-pdf-upload" className="kb-upload-box">
                  <FileUp size={22} />
                  <span className="kb-upload-box__title">Upload Solution PDF</span>
                  <span className="kb-upload-box__hint">
                    Click to select ATS SOP or troubleshooting PDFs (.pdf)
                  </span>
                  <input
                    id="kb-pdf-upload"
                    type="file"
                    accept=".pdf,application/pdf"
                    multiple
                    style={{ display: 'none' }}
                    onChange={handlePdfUpload}
                  />
                </label>

                {uploadNotice && (
                  <div className="workspace-notice" style={{ marginBottom: 0 }} role="status">
                    <span>{uploadNotice}</span>
                  </div>
                )}

                <div className="kb-pdf-list">
                  {pdfDocs.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '20px 12px',
                        fontSize: 12.5,
                        color: 'var(--text-muted)',
                      }}
                    >
                      No solution PDFs uploaded yet. Upload a PDF above for the chatbot knowledge base.
                    </div>
                  ) : (
                    pdfDocs.map((doc) => (
                      <div key={doc.id} className="kb-pdf-item">
                        <div className="kb-pdf-item__meta">
                          <FileText size={18} color="var(--color-green)" style={{ flexShrink: 0 }} />
                          <div style={{ minWidth: 0 }}>
                            <div className="kb-pdf-item__name" title={doc.name}>
                              {doc.name}
                            </div>
                            <div className="kb-pdf-item__sub">
                              {doc.sizeLabel} &middot; {doc.topic}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          <Badge tone="mint">Ready</Badge>
                          <button
                            type="button"
                            className="icon-action-btn icon-action-btn--danger"
                            title="Remove PDF"
                            aria-label={`Remove ${doc.name}`}
                            onClick={() => handleRemovePdf(doc.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}


        </section>
      )}

      {/* Bottom-Right Floating Launcher */}
      <button
        type="button"
        className="kb-fab"
        aria-label={isOpen ? 'Close Asha AI Assistant' : 'Open Asha AI Assistant'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="kb-fab__icon" style={{ padding: 0, overflow: 'visible' }}>
          {isOpen ? (
            <X size={17} />
          ) : (
            <img
              src={AI_AVATAR_URL}
              alt="Asha AI"
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                objectFit: 'cover',
                display: 'block',
                border: '1.5px solid rgba(255,255,255,0.85)',
              }}
            />
          )}
          {!isOpen && <span className="kb-fab__dot" aria-hidden="true" />}
        </span>
        <span>{isOpen ? '' : 'Ask Asha'}</span>
      </button>
    </>
  );
}
