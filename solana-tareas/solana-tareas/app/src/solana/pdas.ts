import { BN } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

// Deben coincidir con las semillas de src/lib.rs:
//   Perfil   <- ["perfil", nombre, owner]
//   Proyecto <- ["proyecto", perfil, id_proyecto]   (u16 little-endian, 2 bytes)
//   Tarea    <- ["tarea", proyecto, id_tarea]       (u16 little-endian, 2 bytes)
const u16 = (n: number) => new BN(n).toArrayLike(Buffer, "le", 2);

export const perfilPda = (owner: PublicKey, nombre: string, programId: PublicKey) =>
  PublicKey.findProgramAddressSync(
    [Buffer.from("perfil"), Buffer.from(nombre), owner.toBuffer()],
    programId
  )[0];

export const proyectoPda = (perfil: PublicKey, id: number, programId: PublicKey) =>
  PublicKey.findProgramAddressSync([Buffer.from("proyecto"), perfil.toBuffer(), u16(id)], programId)[0];

export const tareaPda = (proyecto: PublicKey, id: number, programId: PublicKey) =>
  PublicKey.findProgramAddressSync([Buffer.from("tarea"), proyecto.toBuffer(), u16(id)], programId)[0];
