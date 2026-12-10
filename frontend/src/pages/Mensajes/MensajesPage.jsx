import { useEffect, useState } from "react";
import ConversationList from "./ConversationList";
import ChatPanel from "./ChatPanel";
import InfoPanel from "./InfoPanel";
import { useConversaciones, useConversacion, marcarLeida } from "../../services/mensajesService";
import "./MensajesPage.css";

export default function MensajesPage({ role = "comprador", params }) {
  const conversaciones = useConversaciones(role);
  const [activeId, setActiveId] = useState(params?.conversationId ?? null);

  // Si llegan desde otra pantalla con una conversación indicada, se abre esa
  useEffect(() => {
    if (params?.conversationId) setActiveId(params.conversationId);
  }, [params]);

  const id = conversaciones.some((c) => c.id === activeId) ? activeId : conversaciones[0]?.id ?? null;
  const conv = conversaciones.find((c) => c.id === id);
  const data = useConversacion(id);

  // Al abrir (o recibir mensajes en) la conversación activa, se marca como leída
  const ultimoId = data?.mensajes[data.mensajes.length - 1]?.id;
  useEffect(() => {
    if (id) marcarLeida(id, role);
  }, [id, ultimoId, role]);

  return (
    <div className="mensajes-page">
      <h1 className="page-title">Mensajes</h1>
      <p className="page-subtitle">
        Consultas y conversaciones de pedidos. Todo queda dentro de Abantra, con respaldo de precios y mensajes.
      </p>

      <div className="mensajes-layout">
        <ConversationList conversaciones={conversaciones} activeId={id} onSelect={setActiveId} />
        {conv && data ? (
          <>
            <ChatPanel key={`${role}-${conv.id}`} rol={role} conv={conv} data={data} />
            <InfoPanel rol={role} conv={conv} data={data} />
          </>
        ) : (
          <div className="thread-panel thread-empty">Selecciona una conversación.</div>
        )}
      </div>
    </div>
  );
}
