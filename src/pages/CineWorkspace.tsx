import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Clapperboard, Plus, Upload, Sparkles, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import CineLayout from "@/components/cine/CineLayout";
import AnalysisTracker from "@/components/cine/AnalysisTracker";
import CameraDiagram from "@/components/cine/CameraDiagram";
import LightingDiagram from "@/components/cine/LightingDiagram";
import { STYLES, getStyle } from "@/features/cine/styles";
import { useProjects, createProject, completeProject, regenerateProject } from "@/features/cine/store";
import { validateTitle, validateScript, validateVideoFile, formatBytes } from "@/features/cine/validation";
import { buildShotListCsv, downloadFile, shotListFilename } from "@/features/cine/exportCsv";
import type { StyleId, MediaType } from "@/features/cine/types";

const CineWorkspace = () => {
  const projects = useProjects();
  const location = useLocation();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [script, setScript] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>("script");
  const [styleId, setStyleId] = useState<StyleId>("neo-noir");
  const [error, setError] = useState("");
  const [color, setColor] = useState(0);
  const [light, setLight] = useState<string | null>(null);
  const path = location.pathname.split("/")[2];
  const project = projects.find(p => p.id === path);

  function submit() {
    const problem = validateTitle(title) || (mediaType === "script" ? validateScript(script) : validateVideoFile(file));
    if (problem) { setError(problem); return; }
    const p = createProject({ title: title.trim(), mediaType, styleId, source: mediaType === "script" ? { script } : { fileName: file!.name, fileSize: file!.size, fileType: file!.type } });
    setError("");
    navigate(`/cine/${p.id}`);
  }

  const style = project ? getStyle(project.styleId) : getStyle(styleId);
  const b = project?.breakdown;
  return <CineLayout>
    <div className="mb-6 flex items-center justify-between gap-4 border-b border-border pb-4">
      <Link to={path ? "/cine" : "/"} className="flex items-center gap-2 text-xs text-muted-foreground"><ArrowLeft size={13} />{path ? "Project hub" : "Back to AgriLink"}</Link>
      <span className="font-mono text-[10px] tracking-widest text-primary">DEMO WORKSPACE · SIMULATED ANALYSIS</span>
    </div>
    {!path ? <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div><p className="mb-3 font-mono text-xs tracking-[0.2em] text-primary">YOUR CREATIVE WORKSPACE</p><h1 className="text-4xl font-semibold">Every moment. A cinematic possibility.</h1><p className="mt-3 max-w-xl text-muted-foreground">Turn everyday scenes into a considered visual language. Explore composition, light and color — before the first take.</p></div>
        <Button asChild><Link to="/cine/new"><Plus size={16} className="mr-2" />Create New Cinematic Analysis Project</Link></Button>
      </div>
      <div className="mb-10 grid grid-cols-3 gap-4">{[["PROJECTS", projects.length], ["TARGET STYLES", 4], ["SHOT BLUEPRINTS", projects.length * 6]].map(([label, value]) => <div key={label} className="cine-glass rounded-xl p-5"><p className="font-mono text-[10px] tracking-widest text-muted-foreground">{label}</p><p className="mt-2 text-3xl">{value}</p></div>)}</div>
      <div className="mb-5 flex justify-between"><h2 className="text-lg font-medium">Recent projects</h2><span className="text-xs text-muted-foreground">Sample projects + this session</span></div>
      <div className="grid gap-5 md:grid-cols-2">{projects.map(p => <Link key={p.id} to={`/cine/${p.id}`} className="cine-glass group rounded-xl p-6 transition-colors hover:border-primary/50">
        <div className="mb-6 flex justify-between"><Clapperboard className="text-primary" /><span className="rounded border border-border px-2 py-1 font-mono text-[10px] uppercase">{p.mediaType} · {p.status}</span></div>
        <h3 className="text-xl font-medium">{p.title}</h3><p className="mt-2 text-sm text-muted-foreground">{getStyle(p.styleId).name}</p>
        <div className="mt-6 flex justify-between border-t border-border pt-4"><time className="font-mono text-[10px] text-muted-foreground">{new Date(p.createdAt).toLocaleString()}</time><ArrowUpRight size={16} className="text-primary" /></div>
      </Link>)}</div>
    </> : path === "new" ? <>
      <h1 className="text-3xl font-semibold">Create a new analysis</h1><p className="mb-8 mt-2 text-muted-foreground">Give your scene a cinematic direction.</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="cine-glass space-y-5 rounded-xl p-6"><h2 className="text-xl">01 / Source material</h2><label className="block text-sm">Project title<Input value={title} onChange={e => setTitle(e.target.value)} className="mt-2" placeholder="e.g. Night shift at the diner" /></label>
          <Tabs value={mediaType} onValueChange={v => setMediaType(v as MediaType)}><TabsList><TabsTrigger value="script">Scene script</TabsTrigger><TabsTrigger value="video">Video clip</TabsTrigger></TabsList>
            <TabsContent value="script"><label className="text-sm">Describe your real-world scene<Textarea value={script} onChange={e => setScript(e.target.value)} className="mt-2 min-h-[240px]" placeholder="INT. DINER — NIGHT. Rain on the windows. A stranger sits alone…" /></label><p className="mt-2 text-xs text-muted-foreground">40–5,000 characters · {script.length} entered</p></TabsContent>
            <TabsContent value="video"><label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); setFile(e.dataTransfer.files[0] ?? null); }} className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-border bg-secondary/30 p-6"><Upload className="text-primary" /><span>Drop your footage or choose a file</span><input aria-label="Upload video clip" type="file" accept=".mp4,.mov,.webm,.mkv" onChange={e => setFile(e.target.files?.[0] ?? null)} className="max-w-full text-xs" /><span className="text-xs text-muted-foreground">MP4, MOV, WebM, MKV · up to 500 MB</span>{file && <span className="text-sm text-signal">{file.name} · {formatBytes(file.size)}</span>}</label><p className="mt-3 text-xs text-muted-foreground">Demo mode uses filename and project context, not video frames. Files stay on your device.</p></TabsContent>
          </Tabs>
        </section>
        <section className="cine-glass rounded-xl p-6"><h2 className="mb-5 text-xl">02 / Cinematic target style</h2><div className="space-y-3">{STYLES.map(s => <button key={s.id} aria-pressed={styleId === s.id} onClick={() => setStyleId(s.id)} className={`w-full rounded-lg border p-4 text-left transition-all ${styleId === s.id ? "border-primary bg-primary/10" : "border-border hover:bg-secondary"}`}><span className="font-medium">{s.name}</span><p className="mt-1 text-xs text-muted-foreground">{s.tagline}</p><div className="mt-3 flex h-1.5 overflow-hidden rounded">{s.moods[0].palette.map(c => <span key={c.hex} style={{ background: c.hex, width: `${c.share}%` }} />)}</div></button>)}</div>
          {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}<Button onClick={submit} className="mt-6 w-full"><Sparkles size={16} className="mr-2" />Analyze scene</Button><p className="mt-3 text-center text-xs text-muted-foreground">Simulated engine · projects last for this session only</p>
        </section>
      </div>
    </> : !project || !b ? <div><h1 className="text-2xl">Project not found</h1><p className="mt-3 text-muted-foreground">Demo projects reset when you reload.</p><Button asChild className="mt-5"><Link to="/cine">Return to projects</Link></Button></div> : project.status === "processing" ? <AnalysisTracker project={project} onComplete={() => completeProject(project.id)} /> : <>
      <div className="mb-8 flex flex-wrap justify-between gap-5"><div><p className="font-mono text-xs uppercase tracking-widest text-signal">Analysis complete · {b.moodName}</p><h1 className="mt-2 text-3xl font-semibold">{project.title}</h1><p className="mt-2 text-muted-foreground">{style.name} / {style.aspectRatio}</p></div><div className="flex gap-3"><Button variant="outline" onClick={() => regenerateProject(project.id, project.styleId)}>Regenerate Mood Style</Button><Button onClick={() => downloadFile(shotListFilename(project), buildShotListCsv(project))}><Download size={14} className="mr-2" />Export Shot List Blueprint</Button></div></div>
      <p className="mb-5 text-xs text-muted-foreground">Illustrative recommendations, not measured footage statistics or AI-generated frames.</p>
      <div className="mb-7 grid gap-5 md:grid-cols-2">{[["REAL / SOURCE", b.realSummary], ["CINEMATIC / DIRECTION", b.cinematicSummary]].map(([label, summary]) => <section key={label} className="cine-glass rounded-xl p-6"><p className="mb-4 font-mono text-xs tracking-widest text-primary">{label}</p><p className="text-sm leading-relaxed">{summary}</p><div className="mt-5 flex flex-wrap gap-2">{b.detectedTags.map(t => <span key={t} className="rounded bg-secondary px-2 py-1 text-[10px]">{t}</span>)}</div></section>)}</div>
      <Tabs defaultValue="palette"><TabsList className="mb-5"><TabsTrigger value="palette">Color Palette</TabsTrigger><TabsTrigger value="camera">Camera Composition</TabsTrigger><TabsTrigger value="lighting">Lighting Direction</TabsTrigger><TabsTrigger value="shots">Shot list</TabsTrigger></TabsList>
        <TabsContent value="palette" className="cine-glass rounded-xl p-6"><h2 className="mb-5 text-xl">{b.moodName} / color language</h2><div className="flex h-44 overflow-hidden rounded-xl">{b.palette.map((c, i) => <button aria-label={`Select ${c.name}`} key={c.hex} onClick={() => setColor(i)} style={{ background: c.hex, width: `${c.share}%` }} className="transition-all hover:opacity-80" />)}</div><div className="mt-5 flex flex-wrap gap-4">{b.palette.map((c, i) => <button key={c.hex} onClick={() => setColor(i)} className={`rounded border px-4 py-3 text-left ${color === i ? "border-primary" : "border-border"}`}><p className="text-sm">{c.name}</p><p className="mt-1 font-mono text-xs text-muted-foreground">{c.hex} · {c.share}%</p></button>)}</div><p className="mt-5 text-sm text-muted-foreground">{b.palette[color % b.palette.length].role}</p></TabsContent>
        <TabsContent value="camera" className="cine-glass grid gap-8 rounded-xl p-6 md:grid-cols-2"><CameraDiagram style={style} /><div><h2 className="mb-4 text-xl">{style.camera.compositionLabel}</h2><p className="text-sm leading-relaxed text-muted-foreground">{style.camera.description}</p><p className="mt-6 font-mono text-xs text-primary">{style.camera.angle} / {style.camera.lens}</p><p className="mt-3 text-sm">{style.camera.movementLabel}</p></div></TabsContent>
        <TabsContent value="lighting" className="cine-glass grid gap-5 rounded-xl p-6 md:grid-cols-2"><LightingDiagram style={style} activeId={light} /><div><h2 className="mb-3 text-xl">Lighting plot / {style.lighting.ratio}</h2><p className="mb-5 text-sm text-muted-foreground">{style.lighting.summary}</p>{style.lighting.sources.map(l => <button key={l.id} onClick={() => setLight(light === l.id ? null : l.id)} className="mb-2 w-full rounded-lg border border-border p-3 text-left hover:border-primary"><p className="text-sm">{l.label} · {l.intensity}% · {l.colorTemp}</p><p className="mt-1 text-xs text-muted-foreground">{l.modifier} — {l.note}</p></button>)}</div></TabsContent>
        <TabsContent value="shots" className="cine-glass overflow-x-auto rounded-xl p-6"><table className="w-full text-left text-sm"><thead className="text-muted-foreground"><tr>{["Shot", "Setup", "Lens", "Move", "Time"].map(h => <th key={h} className="pb-4 pr-5 font-normal">{h}</th>)}</tr></thead><tbody>{b.shots.map(s => <tr key={s.id} className="border-t border-border"><td className="py-4 pr-5 font-mono text-primary">{s.id}</td><td className="pr-5">{s.type}<p className="mt-1 text-xs text-muted-foreground">{s.note}</p></td><td className="pr-5">{s.lens}</td><td className="pr-5">{s.movement}</td><td>{s.duration}</td></tr>)}</tbody></table></TabsContent>
      </Tabs>
      <div className="mt-7 overflow-x-auto rounded-xl border border-border"><table className="w-full text-left text-sm"><thead className="bg-secondary"><tr><th className="p-4">Attribute</th><th className="p-4">Real / baseline estimate</th><th className="p-4">Cinematic direction</th></tr></thead><tbody>{b.metrics.map(m => <tr key={m.label} className="border-t border-border"><td className="p-4">{m.label}</td><td className="p-4 text-muted-foreground">{m.real}</td><td className="p-4">{m.cinematic}</td></tr>)}</tbody></table></div>
    </>}
  </CineLayout>;
};
export default CineWorkspace;
