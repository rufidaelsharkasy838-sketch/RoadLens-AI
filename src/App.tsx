import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Code2,
  Download,
  FileCode,
  FileJson,
  FileText,
  FolderTree,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';

import notebookRaw from '../RoadLens_AI/notebooks/RoadLens_AI_Phase1_ML_Pipeline.ipynb?raw';
import apiContractRaw from '../RoadLens_AI/backend/API_CONTRACT.md?raw';
import schemasRaw from '../RoadLens_AI/backend/schemas.py?raw';
import checklistRaw from '../RoadLens_AI/reports/ACADEMIC_CHECKLIST.md?raw';
import readmeRaw from '../RoadLens_AI/README.md?raw';
import requirementsRaw from '../RoadLens_AI/requirements.txt?raw';
import dockerfileRaw from '../RoadLens_AI/Dockerfile?raw';
import gitignoreRaw from '../RoadLens_AI/.gitignore?raw';
import envExampleRaw from '../RoadLens_AI/.env.example?raw';

interface DeliverableFile {
  id: string;
  name: string;
  path: string;
  category: 'Notebook' | 'Backend Contract' | 'Docs & Checklist' | 'Config & Infra';
  description: string;
  content: string;
  mime: string;
}

const DELIVERABLE_FILES: DeliverableFile[] = [
  {
    id: 'notebook',
    name: 'RoadLens_AI_Phase1_ML_Pipeline.ipynb',
    path: 'RoadLens_AI/notebooks/RoadLens_AI_Phase1_ML_Pipeline.ipynb',
    category: 'Notebook',
    description:
      'Complete 22-section Google Colab notebook: Kaggle Secrets auth, 7.7M streaming Parquet audit, >=2.2M stratified sample, EDA, feature engineering, 3 baseline + tuned models, SHAP XAI, and 12 persistent Drive artifacts.',
    content: notebookRaw,
    mime: 'application/x-ipynb+json',
  },
  {
    id: 'api-contract',
    name: 'API_CONTRACT.md',
    path: 'RoadLens_AI/backend/API_CONTRACT.md',
    category: 'Backend Contract',
    description:
      'REST specification for all 8 FastAPI endpoints (/health, /model-info, /metrics, /eda-summary, /model-comparison, /predict, /explain, /what-if) and uncalibrated score policy.',
    content: apiContractRaw,
    mime: 'text/markdown',
  },
  {
    id: 'schemas',
    name: 'schemas.py',
    path: 'RoadLens_AI/backend/schemas.py',
    category: 'Backend Contract',
    description:
      'Pydantic v2 request/response schemas and deterministic 26-to-38 feature builder ensuring zero training-serving skew.',
    content: schemasRaw,
    mime: 'text/x-python',
  },
  {
    id: 'checklist',
    name: 'ACADEMIC_CHECKLIST.md',
    path: 'RoadLens_AI/reports/ACADEMIC_CHECKLIST.md',
    category: 'Docs & Checklist',
    description:
      'Requirement-to-implementation matrix mapping Parts 1–22 to notebook cells and repository files.',
    content: checklistRaw,
    mime: 'text/markdown',
  },
  {
    id: 'readme',
    name: 'README.md',
    path: 'RoadLens_AI/README.md',
    category: 'Docs & Checklist',
    description:
      'Project overview, CC BY-NC-SA 4.0 dataset provenance, Google Colab step-by-step guide, and staged Phase 1–3 architecture.',
    content: readmeRaw,
    mime: 'text/markdown',
  },
  {
    id: 'requirements',
    name: 'requirements.txt',
    path: 'RoadLens_AI/requirements.txt',
    category: 'Config & Infra',
    description:
      'Pinned Python dependencies for Colab ML training and the future FastAPI backend.',
    content: requirementsRaw,
    mime: 'text/plain',
  },
  {
    id: 'dockerfile',
    name: 'Dockerfile',
    path: 'RoadLens_AI/Dockerfile',
    category: 'Config & Infra',
    description:
      'Multi-stage production Docker blueprint for unified React + FastAPI deployment on Google Cloud Run (activated in Phase 3).',
    content: dockerfileRaw,
    mime: 'text/plain',
  },
  {
    id: 'gitignore',
    name: '.gitignore',
    path: 'RoadLens_AI/.gitignore',
    category: 'Config & Infra',
    description:
      'Blocks secrets, kaggle.json, multi-GB CSVs, Parquet intermediates, and large .joblib binaries from Git commits.',
    content: gitignoreRaw,
    mime: 'text/plain',
  },
  {
    id: 'env-example',
    name: '.env.example',
    path: 'RoadLens_AI/.env.example',
    category: 'Config & Infra',
    description: 'Environment template without secrets.',
    content: envExampleRaw,
    mime: 'text/plain',
  },
];

function triggerDownload(file: DeliverableFile) {
  const blob = new Blob([file.content], { type: file.mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string>('notebook');
  const selectedFile =
    DELIVERABLE_FILES.find((f) => f.id === selectedId) ?? DELIVERABLE_FILES[0];

  const colabSteps = [
    {
      title: '1. Configure Kaggle API Secret in Colab',
      detail:
        'Create a Kaggle API token, open Google Colab Secrets (left sidebar key icon), and add KAGGLE_USERNAME and KAGGLE_KEY with Notebook access enabled.',
      done: false,
    },
    {
      title: '2. Upload & Run RoadLens_AI_Phase1_ML_Pipeline.ipynb',
      detail:
        'Upload the downloaded .ipynb to Google Colab, authorize Google Drive mount (MyDrive/RoadLens_AI/), and run all 48 cells sequentially.',
      done: false,
    },
    {
      title: '3. Verify 12 Exported Artifacts & Smoke Test',
      detail:
        'Confirm >=2,200,000 clean unique records were processed, all 3 models trained on the full 2016–2021 split, and all 12 files saved under MyDrive/RoadLens_AI/artifacts/.',
      done: false,
    },
    {
      title: '4. Proceed to Phase 2 & Phase 3',
      detail:
        'Once real trained artifacts and evaluation JSONs exist, implement the FastAPI backend and the full React analytics dashboard.',
      done: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 font-sans">
      <header className="border-b border-slate-800/80 bg-[#0b1120]/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5 text-teal-400 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Phase 1 Engineering Package — Ready for Google Colab</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
              RoadLens AI — US Accident Severity Intelligence Platform
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Phase 1 Artifact Explorer &amp; File Downloader (React dashboard deferred until real trained Colab artifacts are generated)
            </p>
          </div>
          <button
            onClick={() => triggerDownload(DELIVERABLE_FILES[0])}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm transition cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download Colab Notebook (.ipynb)</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0d1425] p-5">
            <div className="flex items-center gap-2 text-teal-400 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Phase 1 Completed Files</span>
            </div>
            <p className="text-3xl font-bold text-white mt-2">{DELIVERABLE_FILES.length}</p>
            <p className="text-xs text-slate-400 mt-1">
              48-cell Colab notebook, FastAPI contract, Pydantic schemas, Dockerfile, checklist, and repo config.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0d1425] p-5">
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
              <Clock className="w-4 h-4" />
              <span>Pending External Execution</span>
            </div>
            <p className="text-3xl font-bold text-white mt-2">Google Colab</p>
            <p className="text-xs text-slate-400 mt-1">
              Requires your Kaggle Secrets &amp; Drive mount to download 7.7M records and train all 3 models on 2.4M rows.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0d1425] p-5">
            <div className="flex items-center gap-2 text-purple-400 text-sm font-semibold">
              <PlayCircle className="w-4 h-4" />
              <span>Phase 2 &amp; 3 Gate</span>
            </div>
            <p className="text-3xl font-bold text-white mt-2">12 Artifacts</p>
            <p className="text-xs text-slate-400 mt-1">
              No fake metrics or mock predictions: the FastAPI server &amp; React dashboard start only after Colab exports real artifacts.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
              <FolderTree className="w-4 h-4 text-teal-400" />
              <span>Downloadable Phase 1 Project Files</span>
            </div>
            {DELIVERABLE_FILES.map((file) => {
              const isActive = file.id === selectedFile.id;
              return (
                <div
                  key={file.id}
                  onClick={() => setSelectedId(file.id)}
                  className={`rounded-xl border p-4 cursor-pointer transition ${
                    isActive
                      ? 'border-teal-500/70 bg-teal-950/20'
                      : 'border-slate-800 bg-[#0d1425] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {file.id === 'notebook' ? (
                          <FileJson className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : file.name.endsWith('.py') ? (
                          <FileCode className="w-4 h-4 text-purple-400 shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-teal-400 shrink-0" />
                        )}
                        <span className="font-mono text-sm font-semibold text-white truncate">
                          {file.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono mt-1">{file.path}</p>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                        {file.description}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerDownload(file);
                      }}
                      title={`Download ${file.name}`}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-teal-500 hover:text-slate-950 text-slate-200 transition shrink-0 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="rounded-2xl border border-slate-800 bg-[#0d1425] overflow-hidden flex flex-col">
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4 bg-[#10192e]">
                <div className="flex items-center gap-2 min-w-0">
                  <Code2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span className="font-mono text-sm text-white truncate">
                    {selectedFile.path}
                  </span>
                </div>
                <button
                  onClick={() => triggerDownload(selectedFile)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
              <pre className="p-5 text-xs font-mono text-slate-300 overflow-auto max-h-[460px] leading-relaxed whitespace-pre-wrap break-words">
                {selectedFile.content.slice(0, 14000)}
                {selectedFile.content.length > 14000
                  ? '\n\n... [Preview truncated in browser — click Download for full file] ...'
                  : ''}
              </pre>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0d1425] p-5">
              <h2 className="text-base font-semibold text-white mb-4">
                Next Actions Required to Execute Phase 1 in Google Colab
              </h2>
              <div className="space-y-3">
                {colabSteps.map((step) => (
                  <div
                    key={step.title}
                    className="rounded-xl border border-slate-800/90 bg-[#0a101f] p-3.5"
                  >
                    <p className="text-sm font-semibold text-teal-300">{step.title}</p>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
