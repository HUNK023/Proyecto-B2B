import { MessageCircle } from "lucide-react";
import { forumThreads } from "./mockData";
import "./NewsAndForum.css";

export default function ForumSection() {
  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">Foro de la comunidad</h3>
        <button className="link-btn">Ver todo</button>
      </div>
      <div className="forum-list">
        {forumThreads.map((t) => (
          <div key={t.id} className="forum-row">
            <span className="forum-row-icon">
              <MessageCircle size={16} strokeWidth={2} />
            </span>
            <div className="forum-row-body">
              <p className="forum-row-title">{t.title}</p>
              <p className="forum-row-meta">
                por {t.author} · {t.lastActivity}
              </p>
            </div>
            <span className="forum-row-replies">{t.replies} respuestas</span>
          </div>
        ))}
      </div>
    </section>
  );
}
