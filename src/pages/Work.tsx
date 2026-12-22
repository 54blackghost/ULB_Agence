import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ContentState } from "../components/ulb/ContentState";
import { FilterBar } from "../components/ulb/FilterBar";
import { MediaThumb } from "../components/ulb/MediaThumb";
import { ProjectDialog } from "../components/ulb/ProjectDialog";
import { fetchProjects, useContent, type Project } from "../lib/content";

function matches(project: Project, filter: string) {
  if (filter === "all") return true;
  if (filter === "image" || filter === "video") return project.project_media.some((m) => m.kind === filter);
  return `cat:${project.category}` === filter;
}

export function Work() {
  const { status, items } = useContent(fetchProjects);
  const [filter, setFilter] = useState("all");
  const [params, setParams] = useSearchParams();

  const categories = [...new Set(items.map((p) => p.category).filter(Boolean))];
  const options = [
    { value: "all", label: "All" },
    { value: "image", label: "Photos" },
    { value: "video", label: "Videos" },
    ...categories.map((c) => ({ value: `cat:${c}`, label: c })),
  ];
  const visible = items.filter((p) => matches(p, filter));

  return (
    <section className="mx-auto min-h-screen max-w-7xl px-6 pb-28 pt-36">
      <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">
        Our <span className="text-gradient">work.</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Photos, videos, brands and platforms we've made with our clients.
      </p>

      {items.length > 0 && <FilterBar label="Filter work" options={options} value={filter} onChange={setFilter} />}

      {visible.length === 0 ? (
        <ContentState
          status={status}
          empty={items.length ? "Nothing in this filter yet." : "Our projects are being added. Come back soon."}
        />
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setParams({ project: p.id }, { state: { keepScroll: true } })}
              className="group text-left"
            >
              <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-surface">
                <MediaThumb
                  media={(filter === "video" && p.project_media.find((m) => m.kind === "video")) || p.project_media[0]}
                  alt={p.title}
                />
              </span>
              <span className="mt-3 block font-display text-lg font-semibold group-hover:text-primary transition">{p.title}</span>
              <span className="block text-sm text-muted-foreground">
                {[p.category, p.client_name].filter(Boolean).join(" · ")}
              </span>
            </button>
          ))}
        </div>
      )}
      <ProjectDialog project={items.find((p) => p.id === params.get("project"))} onClose={() => setParams({}, { state: { keepScroll: true } })} />
    </section>
  );
}
