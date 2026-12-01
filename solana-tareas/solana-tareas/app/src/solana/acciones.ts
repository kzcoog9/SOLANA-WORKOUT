import { Program } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { Perfil, Proyecto, Tarea } from "./lecturas";
import { perfilPda, proyectoPda, tareaPda } from "./pdas";

// Cada acción devuelve la firma; `tx.enviar` espera la confirmación.
// Los argumentos van en el mismo orden que en src/lib.rs.
type Ctx = { program: Program<any>; owner: PublicKey };

export const crearPerfil = ({ program, owner }: Ctx, nombre: string) =>
  program.methods
    .crearPerfil(nombre)
    .accounts({
      owner,
      perfil: perfilPda(owner, nombre, program.programId),
      systemProgram: SystemProgram.programId,
    })
    .rpc();

/** El id del nuevo proyecto es perfil.idCounter + 1 (lo valida el programa). */
export const crearProyecto = ({ program, owner }: Ctx, perfil: Perfil, nombreProyecto: string) =>
  program.methods
    .crearProyecto(perfil.nombre, nombreProyecto)
    .accounts({
      owner,
      perfil: perfil.pda,
      proyecto: proyectoPda(perfil.pda, perfil.idCounter + 1, program.programId),
      systemProgram: SystemProgram.programId,
    })
    .rpc();

export const eliminarProyecto = ({ program, owner }: Ctx, perfil: Perfil, proyecto: Proyecto) =>
  program.methods
    .eliminarProyecto(perfil.nombre, proyecto.id)
    .accounts({ owner, perfil: perfil.pda, proyecto: proyecto.pda })
    .rpc();

/** El id de la nueva tarea es proyecto.idCounter + 1. */
export const crearTarea = ({ program, owner }: Ctx, perfil: Perfil, proyecto: Proyecto, titulo: string) =>
  program.methods
    .crearTarea(perfil.nombre, proyecto.id, titulo)
    .accounts({
      owner,
      perfil: perfil.pda,
      proyecto: proyecto.pda,
      tarea: tareaPda(proyecto.pda, proyecto.idCounter + 1, program.programId),
      systemProgram: SystemProgram.programId,
    })
    .rpc();

export const cambiarEstado = (
  { program, owner }: Ctx,
  perfil: Perfil,
  proyecto: Proyecto,
  tarea: Tarea,
  estado: number
) =>
  program.methods
    .cambiarEstado(perfil.nombre, proyecto.id, tarea.id, estado)
    .accounts({ owner, perfil: perfil.pda, proyecto: proyecto.pda, tarea: tarea.pda })
    .rpc();

export const eliminarTarea = ({ program, owner }: Ctx, perfil: Perfil, proyecto: Proyecto, tarea: Tarea) =>
  program.methods
    .eliminarTarea(perfil.nombre, proyecto.id, tarea.id)
    .accounts({ owner, perfil: perfil.pda, proyecto: proyecto.pda, tarea: tarea.pda })
    .rpc();
