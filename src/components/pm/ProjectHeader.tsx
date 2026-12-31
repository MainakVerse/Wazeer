import { ChevronRight, FolderKanban, Lock } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/board/Board";
import type { Project } from "@/types/workspace";

/** What every page inside a project opens with, in any section. */
export function ProjectHeader({ project, section, href }: { project: Project; section: string; href: string }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-3">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#e3ebff] text-[#0a3df5]"><FolderKanban size={30} aria-hidden /></span>
      <div className="mr-auto min-w-0">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium">
          <Link href={href} prefetch className="hover:underline">{section}</Link>
          <ChevronRight size={12} aria-hidden />
          <span aria-current="page" className="font-bold">{project.name}</span>
        </nav>
        <h2 className="font-heading text-[22px] font-bold leading-tight">{project.name}</h2>
        <p className="text-[13px] font-medium">{project.client} <span className="text-[#4a567f]">· {project.code}</span></p>
      </div>
      <StatusPill status={project.status} />
      <span className="flex h-10 items-center gap-2 rounded-full border border-[#dfe5f6] bg-white px-4 text-[14px] font-bold"><Lock size={16} aria-hidden /> Internal only</span>
    </div>
  );
}
