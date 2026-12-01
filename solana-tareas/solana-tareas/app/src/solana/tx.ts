import { Connection } from "@solana/web3.js";

export type Aviso = { tipo: "ok" | "error"; texto: string; sig?: string };

export const urlExplorer = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;

/** Firma (wallet) → envío → confirmación. Devuelve la firma de la transacción. */
export async function enviar(connection: Connection, accion: () => Promise<string>) {
  const sig = await accion();
  await connection.confirmTransaction(sig, "confirmed");
  return sig;
}

/** Traduce errores de la wallet, de la red y del programa a un mensaje claro. */
export function mensajeError(e: any): string {
  const texto: string = e?.error?.errorMessage ?? e?.message ?? "";
  if (/reject|cancel|declin/i.test(texto)) return "Cancelaste la firma en la wallet.";
  if (/insufficient|0x1\b|debit an account/i.test(texto))
    return "Saldo insuficiente en Devnet. Pide SOL en faucet.solana.com e inténtalo de nuevo.";
  if (/blockhash/i.test(texto)) return "La transacción expiró. Inténtalo otra vez.";
  return texto || "Error desconocido. Revisa la consola del navegador.";
}
