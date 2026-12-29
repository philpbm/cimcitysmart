import { NextResponse } from "next/server";
import emplacements from "@/lib/emplacements.json";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GeoJSON des emplacements, servi directement depuis le fichier embarqué
 *  (géométrie statique : la carte fonctionne toujours, sans dépendre de la base
 *  ni d'un amorçage, et survit aux redéploiements). ?cimetiere=<nom> pour filtrer. */
export async function GET(req: Request) {
  const cimetiere = new URL(req.url).searchParams.get("cimetiere");
  const all = emplacements as any[];
  const rows = cimetiere ? all.filter((e) => e.cimetiere === cimetiere) : all;
  const features = rows.map((e) => ({
    type: "Feature",
    properties: { e_emplacement: e.ref, cim_nom: e.cimetiere, cim_code: e.cimCode || "" },
    geometry: { type: "MultiPolygon", coordinates: e.coords },
  }));
  return NextResponse.json({ type: "FeatureCollection", features });
}
