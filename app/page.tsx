'use client';

import { useState } from 'react';

const SYSTEM_PROMPT = `You are an expert in AI fairness, bias detection, and model auditing. Generate a comprehensive bias audit report in markdown format including:

1. **Audit Scope & Objectives** - What is being audited and why
2. **Fairness Metrics** - Definitions and calculations for: Demographic Parity, Equalized Odds, Calibration, Individual Fairness, Counterfactual Fairness
3. **Bias Detection Results** - Specific biases found across protected attributes
4. **Intersectional Analysis** - Biases that emerge at the intersection of multiple attributes
5. **Root Cause Analysis** - Where bias enters the pipeline (data, training, architecture)
6. **Quantitative Results** - Tables of metrics across subgroups
7. **Mitigation Recommendations** - Pre-processing, in-processing, post-processing strategies
8. **Remediation Roadmap** - Prioritized action plan with timelines

Include specific metrics, thresholds, and actionable guidance.`;

function buildUserPrompt(f: { domain: string; modelType: string; protectedAttrs: string; auditFocus: string }): string {
  return `Generate a comprehensive AI bias audit and fairness metrics report:\n\n**Application Domain:** ${f.domain}\n**Model Type:** ${f.modelType}\n**Protected Attributes:** ${f.protectedAttrs}\n**Audit Focus:** ${f.auditFocus}`;
}

async function callDeepSeek(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY || '';
  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }], temperature: 0.7, max_tokens: 2000 }),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const d = await res.json();
  return d.choices?.[0]?.message?.content || '';
}

export default function BiasAuditPage() {
  const [f, setF] = useState({ domain: 'Hiring & Recruitment', modelType: 'Text Classifier', protectedAttrs: 'Gender, Race, Age, Disability Status', auditFocus: 'Full Equity Audit' });
  const [out, setOut] = useState('');
  const [load, setLoad] = useState(false);
  const [err, setErr] = useState('');

  const gen = async () => { setLoad(true); setErr(''); setOut(''); try { setOut(await callDeepSeek(buildUserPrompt(f))); } catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Err'); } finally { setLoad(false); } };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2"><span className="text-3xl">⚖️</span><h1 className="text-3xl font-bold tracking-tight">AI Bias Audit & Fairness Report Generator</h1></div>
          <p className="text-gray-400 text-sm">Generate comprehensive bias audit reports and fairness metric analyses</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-emerald-400 mb-4">Audit Configuration</h2>
            {[
              { l: 'Application Domain', k: 'domain', o: ['Hiring & Recruitment', 'Criminal Justice / Risk Assessment', 'Healthcare & Medical Diagnosis', 'Financial Services / Lending', 'Education & Admissions', 'Content Moderation & Recommendation'] },
              { l: 'Model Type', k: 'modelType', o: ['Text Classifier', 'Image Classifier', 'Ranking / Recommendation System', 'Speech Recognition', 'Object Detection', 'Generative Model'] },
              { l: 'Protected Attributes', k: 'protectedAttrs', o: ['Gender, Race, Age', 'Gender, Race, Age, Disability Status', 'Religion, Nationality, Language', 'All of the Above + Socioeconomic Status', 'Gender Identity, Sexual Orientation'] },
              { l: 'Audit Focus', k: 'auditFocus', o: ['Full Equity Audit (all metrics)', 'Disparate Impact Analysis', 'Counterfactual Fairness Check', 'Intersectional Bias Deep-Dive', 'Label Bias Investigation'] },
            ].map(({ l, k, o }) => (
              <div key={k}>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">{l}</label>
                <select value={(f as Record<string,string>)[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors">
                  {o.map((x: string) => <option key={x}>{x}</option>)}
                </select>
              </div>
            ))}
            <button onClick={gen} disabled={load} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors text-sm mt-2">
              {load ? <span className="flex items-center justify-center gap-2"><span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />Generating Audit...</span> : '⚖️ Generate Bias Audit Report'}
            </button>
            {err && <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 text-red-300 text-xs"><strong>Error:</strong> {err}</div>}
          </div>
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-emerald-400">Fairness Report</h2>{out && <button onClick={() => navigator.clipboard.writeText(out)} className="text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-colors">📋 Copy</button>}</div>
            <div className="flex-1 bg-gray-950 rounded-xl p-5 border border-gray-800 overflow-auto">
              {out ? (
                <div className="text-sm leading-relaxed text-gray-200 whitespace-pre-wrap">
                  {out.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-white mt-6 mb-3">{line.slice(2)}</h1>;
                    if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold text-emerald-300 mt-5 mb-2">{line.slice(3)}</h2>;
                    if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-semibold text-emerald-200 mt-4 mb-2">{line.slice(4)}</h3>;
                    if (line.startsWith('- ')) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
                    if (line.match(/^\d+\.\s/)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>;
                    if (line.trim() === '') return <br key={i} />;
                    return <p key={i} className="text-gray-300">{line}</p>;
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center py-16"><span className="text-5xl mb-4 opacity-20">⚖️</span><p className="text-sm">Configure and click<br /><strong className="text-gray-400">Generate</strong></p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
