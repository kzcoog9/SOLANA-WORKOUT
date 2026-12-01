// Pruebas para Solana Playground (usa los globals `pg`, `web3`, `BN` y `assert`).
// En Playground: pestaña Test → botón "Test". Corren contra Devnet.

describe("tareas (3 niveles)", () => {
  const owner = pg.wallet.publicKey;
  const programId = pg.program.programId;
  const sys = web3.SystemProgram.programId;

  // Nombre distinto en cada corrida: el PDA del perfil es [perfil, nombre, owner].
  const nombre = "Ana" + Date.now().toString().slice(-6);

  const u16 = (n: number) => new BN(n).toArrayLike(Buffer, "le", 2);
  const [perfil] = web3.PublicKey.findProgramAddressSync(
    [Buffer.from("perfil"), Buffer.from(nombre), owner.toBuffer()],
    programId
  );
  const proyectoPda = (id: number) =>
    web3.PublicKey.findProgramAddressSync(
      [Buffer.from("proyecto"), perfil.toBuffer(), u16(id)],
      programId
    )[0];
  const tareaPda = (idP: number, idT: number) =>
    web3.PublicKey.findProgramAddressSync(
      [Buffer.from("tarea"), proyectoPda(idP).toBuffer(), u16(idT)],
      programId
    )[0];

  const crearProyecto = (id: number, n: string) =>
    pg.program.methods
      .crearProyecto(nombre, n)
      .accounts({ owner, perfil, proyecto: proyectoPda(id), systemProgram: sys })
      .rpc();
  const eliminarProyecto = (id: number) =>
    pg.program.methods
      .eliminarProyecto(nombre, id)
      .accounts({ owner, perfil, proyecto: proyectoPda(id) })
      .rpc();
  const crearTarea = (idP: number, idT: number, titulo: string) =>
    pg.program.methods
      .crearTarea(nombre, idP, titulo)
      .accounts({
        owner,
        perfil,
        proyecto: proyectoPda(idP),
        tarea: tareaPda(idP, idT),
        systemProgram: sys,
      })
      .rpc();
  const cambiar = (idP: number, idT: number, estado: number) =>
    pg.program.methods
      .cambiarEstado(nombre, idP, idT, estado)
      .accounts({ owner, perfil, proyecto: proyectoPda(idP), tarea: tareaPda(idP, idT) })
      .rpc();
  const eliminarTarea = (idP: number, idT: number) =>
    pg.program.methods
      .eliminarTarea(nombre, idP, idT)
      .accounts({ owner, perfil, proyecto: proyectoPda(idP), tarea: tareaPda(idP, idT) })
      .rpc();

  // Comprueba que la promesa falle con el error esperado (nombre del enum Errores)
  const falla = async (p: Promise<unknown>, codigo: string) => {
    try {
      await p;
    } catch (e: any) {
      const real = e?.error?.errorCode?.code ?? String(e);
      assert(String(real).includes(codigo), `Se esperaba ${codigo} y llegó: ${real}`);
      return;
    }
    assert.fail(`Debió fallar con ${codigo}`);
  };

  it("crea el perfil", async () => {
    await pg.program.methods
      .crearPerfil(nombre)
      .accounts({ owner, perfil, systemProgram: sys })
      .rpc();
    const p = await pg.program.account.perfil.fetch(perfil);
    assert.equal(p.nombre, nombre);
    assert.equal(p.idCounter, 0);
    assert.equal(p.proyectos.length, 0);
  });

  it("crea un proyecto con id automático y lo guarda en el perfil", async () => {
    await crearProyecto(1, "Tesis");
    const pr = await pg.program.account.proyecto.fetch(proyectoPda(1));
    assert.equal(pr.idProyecto, 1);
    assert.equal(pr.nombre, "Tesis");
    assert.equal(pr.totalTareas, 0);
    const p = await pg.program.account.perfil.fetch(perfil);
    assert.equal(p.idCounter, 1);
    assert(p.proyectos[0].equals(proyectoPda(1)));
  });

  it("crea una tarea con id automático y la guarda en el proyecto", async () => {
    await crearTarea(1, 1, "Entregar proyecto Solana");
    const t = await pg.program.account.tarea.fetch(tareaPda(1, 1));
    assert.equal(t.idTarea, 1);
    assert.equal(t.estado, 0);
    const pr = await pg.program.account.proyecto.fetch(proyectoPda(1));
    assert.equal(pr.totalTareas, 1);
    assert(pr.tareas[0].equals(tareaPda(1, 1)));
  });

  it("rechaza un título vacío", async () => {
    await falla(crearTarea(1, 2, "   "), "TextoInvalido");
  });

  it("rechaza un estado inválido", async () => {
    await falla(cambiar(1, 1, 9), "EstadoInvalido");
  });

  it("rechaza eliminar una tarea no completada", async () => {
    await falla(eliminarTarea(1, 1), "TareaNoCompletada");
  });

  it("rechaza que otra wallet modifique la tarea", async () => {
    const intruso = web3.Keypair.generate();
    try {
      await pg.program.methods
        .cambiarEstado(nombre, 1, 1, 1)
        .accounts({
          owner: intruso.publicKey,
          perfil,
          proyecto: proyectoPda(1),
          tarea: tareaPda(1, 1),
        })
        .signers([intruso])
        .rpc();
    } catch (e) {
      return; // las semillas/has_one no coinciden con el intruso
    }
    assert.fail("Debió fallar");
  });

  it("rechaza eliminar un proyecto que aún tiene tareas", async () => {
    await falla(eliminarProyecto(1), "TieneTareas");
  });

  it("modifica el estado y elimina la tarea", async () => {
    await cambiar(1, 1, 1);
    assert.equal((await pg.program.account.tarea.fetch(tareaPda(1, 1))).estado, 1);
    await cambiar(1, 1, 2);
    await eliminarTarea(1, 1);
    assert.equal(await pg.connection.getAccountInfo(tareaPda(1, 1)), null);
    const pr = await pg.program.account.proyecto.fetch(proyectoPda(1));
    assert.equal(pr.tareas.length, 0);
    assert.equal(pr.totalTareas, 0);
    assert.equal(pr.idCounter, 1); // el contador no baja: el id 1 no se reutiliza
  });

  it("elimina el proyecto vacío", async () => {
    await eliminarProyecto(1);
    assert.equal(await pg.connection.getAccountInfo(proyectoPda(1)), null);
    const p = await pg.program.account.perfil.fetch(perfil);
    assert.equal(p.proyectos.length, 0);
    assert.equal(p.idCounter, 1);
  });

  it("permite 10 tareas por proyecto y rechaza la 11", async () => {
    await crearProyecto(2, "Proyecto 2");
    for (let id = 1; id <= 10; id++) await crearTarea(2, id, `Tarea ${id}`);
    await falla(crearTarea(2, 11, "Tarea 11"), "LimiteAlcanzado");
  });

  it("permite 10 proyectos por perfil y rechaza el 11", async () => {
    for (let id = 3; id <= 11; id++) await crearProyecto(id, `Proyecto ${id}`);
    const p = await pg.program.account.perfil.fetch(perfil);
    assert.equal(p.proyectos.length, 10);
    await falla(crearProyecto(12, "Proyecto 12"), "LimiteAlcanzado");
  });
});
