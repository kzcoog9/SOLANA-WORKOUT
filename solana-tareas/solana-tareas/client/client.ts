// Cliente para Solana Playground: pestaña Build & Deploy → botón "Run" (o `run` en la terminal).
// Recorre el ciclo completo en Devnet e imprime un enlace de Explorer por transacción.

const owner = pg.wallet.publicKey;
const programId = pg.program.programId;
const sys = web3.SystemProgram.programId;
const nombre = "Demo" + Date.now().toString().slice(-6); // el PDA del perfil usa el nombre

const explorer = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;
const u16 = (n: number) => new BN(n).toArrayLike(Buffer, "le", 2);

const [perfil] = web3.PublicKey.findProgramAddressSync(
  [Buffer.from("perfil"), Buffer.from(nombre), owner.toBuffer()],
  programId
);
const [proyecto] = web3.PublicKey.findProgramAddressSync(
  [Buffer.from("proyecto"), perfil.toBuffer(), u16(1)],
  programId
);
const [tarea] = web3.PublicKey.findProgramAddressSync(
  [Buffer.from("tarea"), proyecto.toBuffer(), u16(1)],
  programId
);

console.log("Program ID:", programId.toBase58());
console.log("Wallet:    ", owner.toBase58());

// CREATE perfil (raíz)
let sig = await pg.program.methods
  .crearPerfil(nombre)
  .accounts({ owner, perfil, systemProgram: sys })
  .rpc();
console.log("✔ Perfil creado:", explorer(sig));

// CREATE proyecto (id automático = id_counter + 1 → 1)
sig = await pg.program.methods
  .crearProyecto(nombre, "Tesis")
  .accounts({ owner, perfil, proyecto, systemProgram: sys })
  .rpc();
console.log("✔ Proyecto creado:", explorer(sig));

// CREATE tarea (id automático dentro del proyecto → 1)
sig = await pg.program.methods
  .crearTarea(nombre, 1, "Entregar proyecto Solana")
  .accounts({ owner, perfil, proyecto, tarea, systemProgram: sys })
  .rpc();
console.log("✔ Tarea creada:", explorer(sig));

// READ
const t = await pg.program.account.tarea.fetch(tarea);
console.log("  id:", t.idTarea, "| título:", t.titulo, "| estado:", t.estado);

// Regla del programa: no se puede eliminar mientras no esté completada
try {
  await pg.program.methods
    .eliminarTarea(nombre, 1, 1)
    .accounts({ owner, perfil, proyecto, tarea })
    .rpc();
  console.log("✘ Esto no debió permitirse");
} catch (e) {
  console.log("✔ Eliminación rechazada:", e.error?.errorCode?.code ?? e.message);
}

// UPDATE
sig = await pg.program.methods
  .cambiarEstado(nombre, 1, 1, 2)
  .accounts({ owner, perfil, proyecto, tarea })
  .rpc();
console.log("✔ Estado → completada:", explorer(sig));

// CLOSE tarea y luego proyecto (el proyecto debe estar vacío)
sig = await pg.program.methods
  .eliminarTarea(nombre, 1, 1)
  .accounts({ owner, perfil, proyecto, tarea })
  .rpc();
console.log("✔ Tarea eliminada (renta recuperada):", explorer(sig));

sig = await pg.program.methods
  .eliminarProyecto(nombre, 1)
  .accounts({ owner, perfil, proyecto })
  .rpc();
console.log("✔ Proyecto eliminado (renta recuperada):", explorer(sig));
