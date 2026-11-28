import { ExternalLink } from "lucide-react";
import {
  avoidList,
  dailyPractice,
  habitBlocks,
  roadmapPhases,
  sessionShape,
  type RoadmapLink,
} from "@/lib/mind/roadmap";

function Links({ links }: { links?: RoadmapLink[] }) {
  if (!links?.length) return null;
  return (
    <ul className="mt-3 space-y-1.5">
      {links.map((link) => (
        <li key={link.url}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-start gap-1.5 text-sm font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-300"
          >
            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {link.label}
              {link.note ? <span className="font-normal text-zinc-500"> — {link.note}</span> : null}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function MindRoadmap() {
  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Start tomorrow</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Watch Spiegel Essentials",
            "Skim APA hypnosis article",
            "Enroll in Grace Method (free)",
            "Do one evening session tonight",
          ].map((item, i) => (
            <li
              key={item}
              className="rounded-2xl border border-teal-100 bg-teal-50/60 px-4 py-4 dark:border-teal-900/50 dark:bg-teal-950/20"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Step {i + 1}
              </span>
              <p className="mt-1 text-[15px] font-medium leading-6 text-zinc-800 dark:text-zinc-200">{item}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Phases</h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
            Work the phases in order. Books ride beside the course — they do not replace practice nights.
          </p>
        </div>

        <ol className="space-y-8">
          {roadmapPhases.map((phase) => (
            <li
              key={phase.id}
              id={phase.id}
              className="overflow-hidden rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="border-b border-zinc-100 bg-gradient-to-br from-teal-50/80 to-transparent px-5 py-5 dark:border-zinc-800 dark:from-teal-950/30 sm:px-7 sm:py-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold text-white">
                    {phase.n}
                  </span>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:bg-zinc-950/60 dark:text-teal-300">
                    {phase.weeks}
                  </span>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-950/60 dark:text-zinc-300">
                    {phase.dailyMinutes}/day
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">{phase.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{phase.goal}</p>
              </div>

              <div className="space-y-6 px-5 py-5 sm:px-7 sm:py-6">
                <ol className="space-y-5">
                  {phase.steps.map((step, idx) => (
                    <li key={step.title} className="border-b border-zinc-100 pb-5 last:border-0 last:pb-0 dark:border-zinc-800">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        {idx + 1}
                        {step.duration ? ` · ${step.duration}` : ""}
                      </p>
                      <h4 className="mt-1 text-base font-semibold text-zinc-950 dark:text-white">{step.title}</h4>
                      <p className="mt-1.5 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{step.detail}</p>
                      <Links links={step.links} />
                    </li>
                  ))}
                </ol>

                <div className="rounded-2xl border border-zinc-100 bg-zinc-50/80 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950/50">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Exit when</p>
                  <ul className="mt-2 space-y-1.5">
                    {phase.exitWhen.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Daily practice schedule</h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
            Fixed times beat motivation. Keep the evening hypnosis slot sacred.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {dailyPractice.map((slot) => (
            <article
              key={slot.slot}
              className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">{slot.slot}</h3>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-500/15 dark:text-teal-300">
                  {slot.minutes} min
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-teal-800 dark:text-teal-300">{slot.practice}</p>
              <p className="mt-1.5 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{slot.how}</p>
              <Links links={slot.links} />
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Self-hypnosis session shape</h2>
        <ol className="grid gap-3 sm:grid-cols-5">
          {sessionShape.map((s, i) => (
            <li
              key={s.step}
              className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {i + 1} · {s.minutes} min
              </p>
              <h3 className="mt-1 font-semibold text-zinc-950 dark:text-white">{s.step}</h3>
              <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{s.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-8">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Food, body, and mind habits
          </h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
            These hold the gains from practice. Start them in Phase 1; tighten in Phase 2–3.
          </p>
        </div>
        {habitBlocks.map((block) => (
          <div key={block.id} className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold text-zinc-950 dark:text-white">{block.title}</h3>
              <p className="mt-1 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{block.blurb}</p>
            </div>
            <ul className="grid gap-3">
              {block.items.map((item) => (
                <li
                  key={item.name}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <h4 className="font-semibold text-zinc-950 dark:text-white">{item.name}</h4>
                  <p className="mt-1.5 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{item.detail}</p>
                  <Links links={item.links} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6 dark:border-amber-900 dark:bg-amber-950/30 sm:p-7">
        <h2 className="text-xl font-semibold text-zinc-950 dark:text-white">What not to do</h2>
        <ul className="mt-4 space-y-2">
          {avoidList.map((line) => (
            <li key={line} className="flex gap-2 text-[15px] leading-7 text-zinc-700 dark:text-zinc-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
              {line}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Study material for personal practice — not medical or therapy advice. For trauma, depression, or clinical
          pain, work with a licensed clinician who uses hypnosis as an adjunct.
        </p>
      </section>
    </div>
  );
}
