import type { ConnectionPhase } from "@openmeet/media";
import type { RejoinView } from "@openmeet/shared";

export interface CallStatus {
  /** Short form for the voice panel. */
  title: string;
  /** Announced in the call strip. */
  text: string;
  /** The call is still coming back by itself. */
  returning: boolean;
  /** The person can ask for the call back. */
  retry: boolean;
}

const ENDED: Record<string, string> = {
  DUPLICATE_IDENTITY: "Esta conta entrou na sala por outro aparelho, e a chamada continua lá. Para voltar aqui, saia da sala e entre de novo.",
  PARTICIPANT_REMOVED: "Sua participação nesta chamada foi encerrada pela sala.",
  ROOM_DELETED: "A sala foi encerrada.",
  ROOM_CLOSED: "A sala foi encerrada.",
};

/** F06-03: what the call strip says when the call is not up. `null` while it is, or while rooms change. */
export function callStatus(rejoin: RejoinView | null, phase: ConnectionPhase, reason: string | null, pending: boolean): CallStatus | null {
  if (rejoin?.status === "waiting" || rejoin?.status === "joining") {
    const text = `A chamada caiu. Voltando sozinha, tentativa ${rejoin.attempt} de ${rejoin.limit}. A câmera e a tela ficam desligadas.`;
    return { title: "Voltando à chamada", text, returning: true, retry: false };
  }
  if (pending) return null;
  if (rejoin?.status === "failed") return { title: "Chamada interrompida", text: "Não foi possível voltar à chamada.", returning: false, retry: true };
  if (rejoin?.status === "refused") {
    return { title: "Chamada interrompida", text: "A instância não permitiu voltar a esta chamada.", returning: false, retry: false };
  }
  if (phase !== "fatal" && phase !== "disconnected") return null;
  const text = ENDED[reason ?? ""] ?? "A chamada foi interrompida. Para voltar, saia da sala e entre de novo.";
  return { title: "Chamada interrompida", text, returning: false, retry: false };
}
