import { requireUser } from "@/server/auth";
import { NxPage, PageHeader } from "@/notia/page-header";
import { MaterialImporter } from "./importer";
export const metadata = { title: "Import course materials" };
export default async function Page() { await requireUser(); return <NxPage header={<PageHeader eyebrow="My Courses" title="Import course materials" context="Bring your syllabus and notes. Review the proposed course before saving."/>}><MaterialImporter /></NxPage>; }
