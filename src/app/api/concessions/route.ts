import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import gerpinnes from "@/lib/gerpinnes.json";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Concessions assemblées depuis le fichier embarqué (calculé une seule fois).
 *  Sert de repli quand la base est vide, pour que la démo marche toujours. */
let _fileRows: any[] | null = null;
function fileConcessions() {
  if (_fileRows) return _fileRows;
  const g: any = gerpinnes as any;
  const cimById: Record<string, any> = {};
  (g.cimetieres || []).forEach((c: any) => { cimById[c.id] = c; });
  const persBy: Record<string, any[]> = {};
  (g.personnes || []).forEach((p: any) => { if (!persBy[p.concessionId]) persBy[p.concessionId] = []; persBy[p.concessionId].push(p); });
  const inhBy: Record<string, any[]> = {};
  (g.inhumations || []).forEach((i: any) => { if (!inhBy[i.concessionId]) inhBy[i.concessionId] = []; inhBy[i.concessionId].push(i); });
  _fileRows = (g.concessions || []).map((c: any) => ({
    ref: c.ref, nature: c.nature, statut: c.statut, denom1: c.denom1 || "", denom2: c.denom2 || "",
    octroi: c.octroi || "", expiration: c.expiration || "", duree: c.duree || "",
    placesTot: c.placesTot != null ? c.placesTot : 1, placesOcc: c.placesOcc != null ? c.placesOcc : 0,
    cimetiere: { nom: (cimById[c.cimetiereId] && cimById[c.cimetiereId].nom) || "" },
    personnes: persBy[c.id] || [],
    inhumations: inhBy[c.id] || [],
    monument: null,
  }));
  return _fileRows;
}

/** Liste filtrable des concessions. Query : ?cimetiere=&nature=&statut=&q= */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  try {
    const where: any = {};
    if (p.get("cimetiere")) where.cimetiere = { nom: p.get("cimetiere") };
    if (p.get("nature")) where.nature = p.get("nature");
    if (p.get("statut")) where.statut = p.get("statut");
    const q = (p.get("q") || "").trim();
    if (q) where.OR = [
      { ref: { contains: q, mode: "insensitive" } },
      { denom1: { contains: q, mode: "insensitive" } },
      { inhumations: { some: { nom: { contains: q, mode: "insensitive" } } } },
      { personnes: { some: { nom: { contains: q, mode: "insensitive" } } } },
    ];
    const concessions = await db.concession.findMany({
      where, orderBy: { ref: "asc" }, take: 10000,
      include: { cimetiere: true, personnes: true, inhumations: true, monument: true },
    });
    if (concessions.length > 0) return NextResponse.json(concessions);
  } catch {
    /* base indisponible : on tombe sur le fichier embarqué */
  }
  // Repli fichier embarqué (filtré comme la base).
  let rows = fileConcessions();
  const cim = p.get("cimetiere"); if (cim) rows = rows.filter((r) => r.cimetiere.nom === cim);
  const nat = p.get("nature"); if (nat) rows = rows.filter((r) => r.nature === nat);
  const st = p.get("statut"); if (st) rows = rows.filter((r) => r.statut === st);
  const q = (p.get("q") || "").trim().toLowerCase();
  if (q) rows = rows.filter((r) => (r.ref + " " + r.denom1).toLowerCase().includes(q));
  return NextResponse.json(rows);
}

const personneSchema = z.object({
  role: z.string(), nom: z.string(), prenom: z.string().optional(),
  nn: z.string().optional(), lieuNaiss: z.string().optional(),
  naissance: z.string().optional(), adresse: z.string().optional(),
});
const schema = z.object({
  ref: z.string().min(1), cimetiere: z.string().min(1),
  nature: z.string(), statut: z.string().optional(),
  denom1: z.string().optional(), denom2: z.string().optional(),
  octroi: z.string().optional(), expiration: z.string().optional(), duree: z.string().optional(),
  placesTot: z.number().optional(), placesOcc: z.number().optional(),
  personnes: z.array(personneSchema).optional(),
});

/** Crée une concession (avec ses personnes). */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ erreur: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;
  const cim = await db.cimetiere.upsert({
    where: { nom: d.cimetiere }, update: {}, create: { nom: d.cimetiere, commune: "Gerpinnes" },
  });
  const rec = await db.concession.create({
    data: {
      ref: d.ref, cimetiereId: cim.id, nature: d.nature, statut: d.statut || "octroyee",
      denom1: d.denom1 || "", denom2: d.denom2 || "", octroi: d.octroi, expiration: d.expiration,
      duree: d.duree, placesTot: d.placesTot ?? 1, placesOcc: d.placesOcc ?? 0,
      personnes: d.personnes && d.personnes.length ? { create: d.personnes } : undefined,
    },
    include: { cimetiere: true, personnes: true, inhumations: true, monument: true },
  });
  return NextResponse.json(rec, { status: 201 });
}

/** Met à jour une concession (par ref). Body partiel. */
export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const ref = body.ref;
  if (!ref) return NextResponse.json({ erreur: "ref requise." }, { status: 400 });
  const data: any = {};
  for (const k of ["nature", "statut", "denom1", "denom2", "octroi", "expiration", "duree", "placesTot", "placesOcc"]) {
    if (body[k] !== undefined) data[k] = body[k];
  }
  try {
    const rec = await db.concession.update({ where: { ref }, data });
    return NextResponse.json(rec);
  } catch {
    return NextResponse.json({ erreur: "Concession introuvable." }, { status: 404 });
  }
}
