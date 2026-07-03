import { useState } from 'react';
import { Mic, MicOff, Languages, AlertCircle } from 'lucide-react';
import { useVoiceInput } from '../hooks/useVoiceInput';

export default function VoiceInputButton({ onResult, language = 'english', compact = false }) {
  const { isListening, transcript, error, isSupported, toggleListening } = useVoiceInput(language);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [currentLang, setCurrentLang] = useState(language);

  const handleToggle = () => {
    if (isSupported) toggleListening();
  };

  if (transcript && !isListening) {
    onResult?.(transcript);
  }

  if (!isSupported) {
    if (compact) return null;
    return (
      <span className="inline-flex items-center gap-1 text-xs text-amber-500 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
        <AlertCircle className="w-3 h-3" />
        Voice requires Chrome/Edge
      </span>
    );
  }

  if (compact) {
    return (
      <div className="relative inline-flex">
        <button
          type="button"
          onClick={handleToggle}
          className={`p-2 rounded-lg transition-all ${
            isListening
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 animate-pulse'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
          }`}
          title={isListening ? 'Stop recording' : 'Start voice input'}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
        {isListening && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
        )}
        {error && (
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-red-500 whitespace-nowrap">{error}</span>
        )}
      </div>
    );
  }

  return (
    <div className="relative inline-flex items-center gap-1">
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
          isListening
            ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 animate-pulse'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
        }`}
        title={isListening ? 'Stop recording' : 'Start voice input'}
      >
        {isListening ? (
          <>
            <MicOff className="w-4 h-4" />
            Listening...
          </>
        ) : (
          <>
            <Mic className="w-4 h-4" />
            {currentLang === 'urdu' ? 'اردو' : 'Voice'}
          </>
        )}
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setShowLangMenu(!showLangMenu)}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          title="Change language"
        >
          <Languages className="w-4 h-4" />
        </button>
        {showLangMenu && (
          <div className="absolute right-0 top-full mt-1 z-20 bg-white rounded-xl border border-slate-200 shadow-xl py-1 min-w-[140px] animate-scale-in">
            {[
              { key: 'english', label: 'English' },
              { key: 'urdu', label: 'اردو (Urdu)' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => { setCurrentLang(opt.key); setShowLangMenu(false); }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors ${
                  currentLang === opt.key ? 'text-sky-600 font-medium' : 'text-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <span className="text-xs text-red-500 ml-2">{error}</span>
      )}
    </div>
  );
}