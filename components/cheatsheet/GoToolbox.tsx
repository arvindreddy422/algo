"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import {
  buildCommand,
  checkPrintf,
  checkRegexp,
  dockerFile,
  explainGoMod,
  ghaWorkflow,
  godboltUrl,
  jsonToGo,
  lintGo,
  profileCommands,
  sampleGo,
  structLayout,
  testCommand,
  timeLayout,
  type ActionOpts,
  type BuildOpts,
  type DockerOpts,
  type ProfileOpts,
  type TestOpts,
} from "@/lib/cheatsheets/go-tools";

const tabs = [
  ["check", "Check code"],
  ["build", "go build"],
  ["docker", "Dockerfile"],
  ["test", "go test"],
  ["actions", "GitHub Actions"],
  ["profile", "Profiling"],
] as const;

type Tab = (typeof tabs)[number][0];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
      {label}
      {children}
    </label>
  );
}

const control = "rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

export function GoToolbox() {
  const [tab, setTab] = useState<Tab>("check");
  const [input, setInput] = useState(sampleGo);
  const [output, setOutput] = useState("Paste Go, a Printf call, JSON, a date pattern, a regexp, a struct, or a go.mod. Ctrl+Enter runs the pattern check.");
  const [bits, setBits] = useState<32 | 64>(64);
  const [omitempty, setOmitempty] = useState(false);
  const [omitzero, setOmitzero] = useState(false);
  const [pointers, setPointers] = useState(false);
  const [copied, setCopied] = useState(false);

  const [build, setBuild] = useState<BuildOpts>({
    goos: "linux",
    goarch: "amd64",
    mode: "release",
    cgo: "off",
    shell: "bash",
    output: "bin/app",
    pkg: "./cmd/app",
    version: "1.4.0",
    versionVar: "main.version",
    tags: "",
    race: false,
    pgo: false,
  });
  const [docker, setDocker] = useState<DockerOpts>({
    binary: "app",
    pkg: "./cmd/app",
    port: "8080",
    goVersion: "1.27",
    image: "distroless",
    cache: true,
    cgo: false,
  });
  const [test, setTest] = useState<TestOpts>({
    kind: "test",
    packages: "./...",
    run: "",
    count: "",
    timeout: "",
    verbose: false,
    short: false,
    shuffle: false,
  });
  const [actions, setActions] = useState<ActionOpts>({
    goVersion: "file",
    linter: "golangci",
    macos: false,
    windows: false,
    race: true,
    vuln: true,
  });
  const [profile, setProfile] = useState<ProfileOpts>({
    tool: "server",
    profile: "profile",
    addr: "localhost:6060",
    seconds: "30",
    pkg: "./...",
    breakpoint: "main.go:20",
  });

  const built = useMemo(() => {
    if (tab === "build") return buildCommand(build);
    if (tab === "docker") return dockerFile(docker);
    if (tab === "test") return testCommand(test);
    if (tab === "actions") return ghaWorkflow(actions);
    if (tab === "profile") return profileCommands(profile);
    return output;
  }, [tab, build, docker, test, actions, profile, output]);

  function runLint() {
    const issues = lintGo(input);
    setOutput(
      issues.length
        ? issues.map((issue) => `line ${issue.line}: ${issue.message}`).join("\n")
        : "No pattern hits. This is not the compiler: it only looks for a fixed set of mistakes."
    );
  }

  async function copy() {
    await navigator.clipboard.writeText(built);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <section className="print:hidden space-y-4 rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
      <div className="flex flex-wrap gap-1.5">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={
              tab === id
                ? "rounded-full bg-cyan-600 px-3 py-1 text-xs font-semibold text-white"
                : "rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            }
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "check" ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                runLint();
              }
            }}
            spellCheck={false}
            className="min-h-72 w-full rounded-xl border border-zinc-300 bg-zinc-50 p-3 font-mono text-[13px] leading-5 text-zinc-900 outline-none focus:border-cyan-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <pre className="min-h-72 overflow-auto rounded-xl border border-zinc-200 bg-zinc-950 p-3 font-mono text-[13px] leading-5 whitespace-pre-wrap text-emerald-200">
            {output}
          </pre>
        </div>
      ) : (
        <pre className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-950 p-3 font-mono text-[13px] leading-5 whitespace-pre-wrap text-emerald-200">
          {built}
        </pre>
      )}

      {tab === "check" && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={runLint}>Lint</button>
          <button type="button" className={btn} onClick={() => setOutput(checkPrintf(input))}>Printf verbs</button>
          <button type="button" className={btn} onClick={() => setOutput(jsonToGo(input, { omitempty, omitzero, pointers }))}>JSON to Go</button>
          <button type="button" className={btn} onClick={() => setOutput(timeLayout(input))}>Time layout</button>
          <button type="button" className={btn} onClick={() => setOutput(checkRegexp(input))}>Regex</button>
          <button type="button" className={btn} onClick={() => setOutput(explainGoMod(input))}>Read go.mod</button>
          <button type="button" className={btn} onClick={() => setOutput(structLayout(input, bits))}>Struct layout</button>
          <button
            type="button"
            className={btn}
            onClick={() => window.open(godboltUrl(input), "_blank", "noopener,noreferrer")}
          >
            Compiler Explorer
          </button>
          <button type="button" className={btn} onClick={() => { setInput(sampleGo()); setOutput("Sample restored."); }}>Reset sample</button>
          <label className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
            <input type="checkbox" checked={omitempty} onChange={(e) => setOmitempty(e.target.checked)} /> omitempty
          </label>
          <label className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
            <input type="checkbox" checked={omitzero} onChange={(e) => setOmitzero(e.target.checked)} /> omitzero
          </label>
          <label className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
            <input type="checkbox" checked={pointers} onChange={(e) => setPointers(e.target.checked)} /> pointers
          </label>
          <label className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
            bits
            <select className={control} value={bits} onChange={(e) => setBits(Number(e.target.value) as 32 | 64)}>
              <option value={64}>64</option>
              <option value={32}>32</option>
            </select>
          </label>
        </div>
      )}

      {tab === "build" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="GOOS">
            <select className={control} value={build.goos} onChange={(e) => setBuild({ ...build, goos: e.target.value })}>
              {["linux", "darwin", "windows", "freebsd", "js", "wasip1", "android"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>
          <Field label="GOARCH">
            <select className={control} value={build.goarch} onChange={(e) => setBuild({ ...build, goarch: e.target.value })}>
              {["amd64", "arm64", "386", "arm", "riscv64", "ppc64le", "s390x", "loong64", "wasm"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>
          <Field label="Build for">
            <select className={control} value={build.mode} onChange={(e) => setBuild({ ...build, mode: e.target.value as BuildOpts["mode"] })}>
              <option value="debug">debugging</option>
              <option value="release">release</option>
              <option value="small">small release, stripped</option>
            </select>
          </Field>
          <Field label="cgo">
            <select className={control} value={build.cgo} onChange={(e) => setBuild({ ...build, cgo: e.target.value as BuildOpts["cgo"] })}>
              <option value="off">off, static binary</option>
              <option value="on">on</option>
              <option value="default">default</option>
            </select>
          </Field>
          <Field label="Shell"><select className={control} value={build.shell} onChange={(e) => setBuild({ ...build, shell: e.target.value as BuildOpts["shell"] })}><option value="bash">bash, zsh</option><option value="powershell">PowerShell</option></select></Field>
          <Field label="Output"><input className={control} value={build.output} onChange={(e) => setBuild({ ...build, output: e.target.value })} /></Field>
          <Field label="Package"><input className={control} value={build.pkg} onChange={(e) => setBuild({ ...build, pkg: e.target.value })} /></Field>
          <Field label="Version variable"><input className={control} value={build.versionVar} onChange={(e) => setBuild({ ...build, versionVar: e.target.value })} /></Field>
          <Field label="Version"><input className={control} value={build.version} onChange={(e) => setBuild({ ...build, version: e.target.value })} /></Field>
          <Field label="Build tags"><input className={control} value={build.tags} onChange={(e) => setBuild({ ...build, tags: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={build.race} onChange={(e) => setBuild({ ...build, race: e.target.checked })} /> Race detector</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={build.pgo} onChange={(e) => setBuild({ ...build, pgo: e.target.checked })} /> Profile guided optimization</label>
        </div>
      )}

      {tab === "docker" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Binary"><input className={control} value={docker.binary} onChange={(e) => setDocker({ ...docker, binary: e.target.value })} /></Field>
          <Field label="Package"><input className={control} value={docker.pkg} onChange={(e) => setDocker({ ...docker, pkg: e.target.value })} /></Field>
          <Field label="Port"><input className={control} value={docker.port} onChange={(e) => setDocker({ ...docker, port: e.target.value })} /></Field>
          <Field label="Go version">
            <select className={control} value={docker.goVersion} onChange={(e) => setDocker({ ...docker, goVersion: e.target.value })}>
              <option>1.27</option>
              <option>1.26</option>
            </select>
          </Field>
          <Field label="Final image">
            <select className={control} value={docker.image} onChange={(e) => setDocker({ ...docker, image: e.target.value as DockerOpts["image"] })}>
              <option value="distroless">distroless static, nonroot</option>
              <option value="scratch">scratch</option>
              <option value="alpine">alpine</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={docker.cache} onChange={(e) => setDocker({ ...docker, cache: e.target.checked })} /> BuildKit cache mounts</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={docker.cgo} onChange={(e) => setDocker({ ...docker, cgo: e.target.checked })} /> Needs cgo</label>
        </div>
      )}

      {tab === "test" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Run">
            <select className={control} value={test.kind} onChange={(e) => setTest({ ...test, kind: e.target.value as TestOpts["kind"] })}>
              <option value="test">tests</option>
              <option value="race">tests with the race detector</option>
              <option value="cover">tests with coverage</option>
              <option value="bench">benchmarks</option>
              <option value="fuzz">a fuzz target</option>
              <option value="json">tests as JSON</option>
            </select>
          </Field>
          <Field label="Packages"><input className={control} value={test.packages} onChange={(e) => setTest({ ...test, packages: e.target.value })} /></Field>
          <Field label="Name pattern"><input className={control} value={test.run} onChange={(e) => setTest({ ...test, run: e.target.value })} placeholder="TestAbs or FuzzReverse" /></Field>
          <Field label="Count"><input className={control} value={test.count} onChange={(e) => setTest({ ...test, count: e.target.value })} /></Field>
          <Field label="Timeout"><input className={control} value={test.timeout} onChange={(e) => setTest({ ...test, timeout: e.target.value })} placeholder="5m or 30s" /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={test.verbose} onChange={(e) => setTest({ ...test, verbose: e.target.checked })} /> Verbose</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={test.short} onChange={(e) => setTest({ ...test, short: e.target.checked })} /> Short</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={test.shuffle} onChange={(e) => setTest({ ...test, shuffle: e.target.checked })} /> Shuffle order</label>
        </div>
      )}

      {tab === "actions" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Go version">
            <select className={control} value={actions.goVersion} onChange={(e) => setActions({ ...actions, goVersion: e.target.value as ActionOpts["goVersion"] })}>
              <option value="file">from go.mod</option>
              <option value="stable">latest stable</option>
              <option value="both">1.27 and 1.26</option>
            </select>
          </Field>
          <Field label="Linter">
            <select className={control} value={actions.linter} onChange={(e) => setActions({ ...actions, linter: e.target.value as ActionOpts["linter"] })}>
              <option value="golangci">golangci-lint</option>
              <option value="staticcheck">staticcheck</option>
              <option value="vet">go vet only</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={actions.macos} onChange={(e) => setActions({ ...actions, macos: e.target.checked })} /> macOS too</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={actions.windows} onChange={(e) => setActions({ ...actions, windows: e.target.checked })} /> Windows too</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={actions.race} onChange={(e) => setActions({ ...actions, race: e.target.checked })} /> Race detector</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={actions.vuln} onChange={(e) => setActions({ ...actions, vuln: e.target.checked })} /> govulncheck</label>
        </div>
      )}

      {tab === "profile" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Tool">
            <select className={control} value={profile.tool} onChange={(e) => setProfile({ ...profile, tool: e.target.value as ProfileOpts["tool"] })}>
              <option value="server">pprof on a running server</option>
              <option value="bench">pprof from a benchmark</option>
              <option value="trace">execution trace</option>
              <option value="delve">Delve debugger</option>
            </select>
          </Field>
          <Field label="Profile">
            <select className={control} value={profile.profile} onChange={(e) => setProfile({ ...profile, profile: e.target.value as ProfileOpts["profile"] })}>
              <option value="profile">CPU</option>
              <option value="heap">heap in use</option>
              <option value="allocs">all allocations</option>
              <option value="goroutine">goroutines</option>
              <option value="mutex">mutex contention</option>
              <option value="block">blocking</option>
              <option value="goroutineleak">goroutine leaks (1.27)</option>
            </select>
          </Field>
          <Field label="pprof address"><input className={control} value={profile.addr} onChange={(e) => setProfile({ ...profile, addr: e.target.value })} /></Field>
          <Field label="Seconds"><input className={control} value={profile.seconds} onChange={(e) => setProfile({ ...profile, seconds: e.target.value })} /></Field>
          <Field label="Package"><input className={control} value={profile.pkg} onChange={(e) => setProfile({ ...profile, pkg: e.target.value })} /></Field>
          <Field label="Break at"><input className={control} value={profile.breakpoint} onChange={(e) => setProfile({ ...profile, breakpoint: e.target.value })} /></Field>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={copy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          Copy
        </button>
        {tab === "check" && (
          <button type="button" className={btn} onClick={() => setInput(output)}>
            Use output as input
          </button>
        )}
      </div>
    </section>
  );
}

const btn = "inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-800 hover:border-cyan-500 hover:text-cyan-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-cyan-500";
