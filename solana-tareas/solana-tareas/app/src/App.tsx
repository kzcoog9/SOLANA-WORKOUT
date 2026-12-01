import { useCallback, useEffect, useMemo, useState } from "react";
import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import idl from "./idl/tareas.json";
import * as acciones from "./solana/acciones";
import { Perfil, Proyecto, Tarea, leerPerfiles, leerProyectos, leerTareas } from "./solana/lecturas";
import { perfilPda } from "./solana/pdas";
import { Aviso, enviar, mensajeError, urlExplorer } from "./solana/tx";

const MAX = 10;
const COMPLETADA = 2;
const ETIQUETA = ["Pendiente", "En progreso", "Completada"];
const CLASE = ["pendiente", "enProgreso", "completada"];

export default function App() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  const [nombre, setNombre] = useState("");
  const [nombreProyecto, setNombreProyecto] = useState("");
  const [titulo, setTitulo] = useState("");
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [selPerfil, setSelPerfil] = useState("");
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [selProyecto, setSelProyecto] = useState("");
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [cargando, setCargando] = useState(false);

  const program = useMemo(() => {
    if (!wallet) return null;
    const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });
    return new Program(idl as any, provider);
  }, [connection, wallet]);

  const ctx = useMemo(
    () => (program && wallet ? { program, owner: wallet.publicKey } : null),
    [program, wallet]
  );

  const perfil = perfiles.find((p) => p.pda.toBase58() === selPerfil) ?? null;
  const proyecto = proyectos.find((p) => p.pda.toBase58() === selProyecto) ?? null;

  // READ en cadena: perfiles del owner → proyectos del perfil → tareas del proyecto
  const cargar = useCallback(async () => {
    if (!ctx) return;
    const ps = await leerPerfiles(ctx.program, ctx.owner);
    setPerfiles(ps);
    setSelPerfil((prev) => (ps.some((p) => p.pda.toBase58() === prev) ? prev : ps[0]?.pda.toBase58() ?? ""));
  }, [ctx]);

  useEffect(() => {
    setPerfiles([]);
    setSelPerfil("");
    cargar().catch(() => {});
  }, [cargar]);

  useEffect(() => {
    if (!ctx || !perfil) return setProyectos([]);
    leerProyectos(ctx.program, perfil)
      .then((ps) => {
        setProyectos(ps);
        setSelProyecto((prev) => (ps.some((p) => p.pda.toBase58() === prev) ? prev : ps[0]?.pda.toBase58() ?? ""));
      })
      .catch(() => setProyectos([]));
  }, [ctx, perfil]);

  useEffect(() => {
    if (!ctx || !proyecto) return setTareas([]);
    leerTareas(ctx.program, proyecto).then(setTareas).catch(() => setTareas([]));
  }, [ctx, proyecto]);

  // Firma → confirmación → recarga de datos → aviso con enlace al Explorer
  const ejecutar = async (accion: () => Promise<string>, exito: string) => {
    setCargando(true);
    setAviso(null);
    try {
      const sig = await enviar(connection, accion);
      await cargar();
      setAviso({ tipo: "ok", texto: exito, sig });
      return true;
    } catch (e) {
      setAviso({ tipo: "error", texto: mensajeError(e) });
      return false;
    } finally {
      setCargando(false);
    }
  };

  const nuevoPerfil = async () => {
    const n = nombre.trim();
    if (await ejecutar(() => acciones.crearPerfil(ctx!, n), "Perfil creado")) {
      setSelPerfil(perfilPda(ctx!.owner, n, ctx!.program.programId).toBase58());
      setNombre("");
    }
  };
  const nuevoProyecto = async () => {
    if (await ejecutar(() => acciones.crearProyecto(ctx!, perfil!, nombreProyecto.trim()), "Proyecto creado"))
      setNombreProyecto("");
  };
  const bajaProyecto = (p: Proyecto) =>
    ejecutar(() => acciones.eliminarProyecto(ctx!, perfil!, p), "Proyecto eliminado y renta recuperada");
  const nuevaTarea = async () => {
    if (await ejecutar(() => acciones.crearTarea(ctx!, perfil!, proyecto!, titulo.trim()), "Tarea creada"))
      setTitulo("");
  };
  const avanzar = (t: Tarea) =>
    ejecutar(
      () => acciones.cambiarEstado(ctx!, perfil!, proyecto!, t, t.estado + 1),
      `Estado actualizado a ${ETIQUETA[t.estado + 1].toLowerCase()}`
    );
  const eliminar = (t: Tarea) =>
    ejecutar(() => acciones.eliminarTarea(ctx!, perfil!, proyecto!, t), "Tarea eliminada y renta recuperada");

  return (
    <main className="wrap">
      <header className="top">
        <div>
          <h1>Tareas en Solana</h1>
          <p className="sub">Perfil → proyectos → tareas. Cada elemento es una cuenta PDA que puedes cerrar para recuperar la renta.</p>
        </div>
        <WalletMultiButton />
      </header>

      {aviso && (
        <div className={`aviso ${aviso.tipo}`} role="status">
          {aviso.texto}
          {aviso.sig && (
            <>
              {" "}
              <a href={urlExplorer(aviso.sig)} target="_blank" rel="noreferrer">Ver transacción</a>
            </>
          )}
        </div>
      )}

      {!wallet && <p className="vacio">Conecta tu wallet en Devnet para empezar.</p>}

      {wallet && (
        <section className="panel">
          <div className="cabecera">
            <h2>{perfiles.length === 0 ? "Crea tu perfil" : "Perfil"}</h2>
            {perfiles.length > 1 && (
              <select value={selPerfil} onChange={(e) => setSelPerfil(e.target.value)} aria-label="Perfil">
                {perfiles.map((p) => (
                  <option key={p.pda.toBase58()} value={p.pda.toBase58()}>{p.nombre}</option>
                ))}
              </select>
            )}
            {perfiles.length === 1 && <span className="estado">{perfiles[0].nombre}</span>}
          </div>
          <div className="fila">
            <input value={nombre} maxLength={30} placeholder="Nombre del perfil" onChange={(e) => setNombre(e.target.value)} />
            <button disabled={cargando || !nombre.trim()} onClick={nuevoPerfil}>Crear perfil</button>
          </div>
        </section>
      )}

      {wallet && perfil && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="cabecera">
            <h2>Proyectos</h2>
            <span className="estado">{perfil.proyectos.length}/{MAX}</span>
          </div>
          <div className="fila">
            <input value={nombreProyecto} maxLength={30} placeholder="Nuevo proyecto" onChange={(e) => setNombreProyecto(e.target.value)} />
            <button disabled={cargando || perfil.proyectos.length >= MAX || !nombreProyecto.trim()} onClick={nuevoProyecto}>
              Agregar proyecto
            </button>
          </div>
          {proyectos.length === 0 ? (
            <p className="vacio">Aún no tienes proyectos.</p>
          ) : (
            <ul className="lista">
              {proyectos.map((p) => (
                <li key={p.pda.toBase58()} className={p.pda.toBase58() === selProyecto ? "enProgreso" : ""}>
                  <button className="enlace" onClick={() => setSelProyecto(p.pda.toBase58())}>{p.nombre}</button>
                  <span className="estado">{p.totalTareas} tareas</span>
                  <button className="sec" disabled={cargando || p.totalTareas > 0} onClick={() => bajaProyecto(p)}
                    title={p.totalTareas > 0 ? "Elimina primero sus tareas" : ""}>
                    Eliminar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {wallet && perfil && proyecto && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="cabecera">
            <h2>Tareas de {proyecto.nombre}</h2>
            <span className="estado">{proyecto.totalTareas}/{MAX}</span>
          </div>
          <div className="fila">
            <input value={titulo} maxLength={50} placeholder="Nueva tarea" onChange={(e) => setTitulo(e.target.value)} />
            <button disabled={cargando || proyecto.totalTareas >= MAX || !titulo.trim()} onClick={nuevaTarea}>
              Agregar tarea
            </button>
          </div>
          {tareas.length === 0 ? (
            <p className="vacio">Este proyecto aún no tiene tareas.</p>
          ) : (
            <ul className="lista">
              {tareas.map((t) => (
                <li key={t.pda.toBase58()} className={CLASE[t.estado]}>
                  <span className="tit">{t.titulo}</span>
                  <span className="estado">{ETIQUETA[t.estado]}</span>
                  {t.estado < COMPLETADA ? (
                    <button className="sec" disabled={cargando} onClick={() => avanzar(t)}>
                      Marcar {ETIQUETA[t.estado + 1].toLowerCase()}
                    </button>
                  ) : (
                    <button className="sec" disabled={cargando} onClick={() => eliminar(t)}>Eliminar tarea</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
