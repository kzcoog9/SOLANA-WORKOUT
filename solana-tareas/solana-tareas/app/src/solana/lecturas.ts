import { Program } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

export type Perfil = { pda: PublicKey; nombre: string; proyectos: PublicKey[]; idCounter: number };
export type Proyecto = {
  pda: PublicKey;
  id: number;
  nombre: string;
  tareas: PublicKey[];
  totalTareas: number;
  idCounter: number;
};
// estado: 0 pendiente, 1 en progreso, 2 completada
export type Tarea = { pda: PublicKey; id: number; titulo: string; estado: number };

/** Perfiles del owner: `owner` es el primer campo, justo después del discriminador (offset 8). */
export async function leerPerfiles(program: Program<any>, owner: PublicKey): Promise<Perfil[]> {
  const cuentas = await (program.account as any).perfil.all([
    { memcmp: { offset: 8, bytes: owner.toBase58() } },
  ]);
  return cuentas.map((c: any) => ({
    pda: c.publicKey,
    nombre: c.account.nombre,
    proyectos: c.account.proyectos,
    idCounter: c.account.idCounter,
  }));
}

/** Proyectos del perfil: se leen por las PDAs guardadas en `perfil.proyectos`. */
export async function leerProyectos(program: Program<any>, perfil: Perfil): Promise<Proyecto[]> {
  if (perfil.proyectos.length === 0) return [];
  const datos = await (program.account as any).proyecto.fetchMultiple(perfil.proyectos);
  return datos
    .map((d: any, i: number) =>
      d
        ? {
            pda: perfil.proyectos[i],
            id: d.idProyecto,
            nombre: d.nombre,
            tareas: d.tareas,
            totalTareas: d.totalTareas,
            idCounter: d.idCounter,
          }
        : null
    )
    .filter(Boolean)
    .sort((a: Proyecto, b: Proyecto) => a.id - b.id);
}

/** Tareas del proyecto: se leen por las PDAs guardadas en `proyecto.tareas`. */
export async function leerTareas(program: Program<any>, proyecto: Proyecto): Promise<Tarea[]> {
  if (proyecto.tareas.length === 0) return [];
  const datos = await (program.account as any).tarea.fetchMultiple(proyecto.tareas);
  return datos
    .map((d: any, i: number) =>
      d ? { pda: proyecto.tareas[i], id: d.idTarea, titulo: d.titulo, estado: d.estado } : null
    )
    .filter(Boolean)
    .sort((a: Tarea, b: Tarea) => a.id - b.id);
}
