import { Newspaper } from "lucide-react";
import { dailyNews } from "./mockData";
import "./NewsAndForum.css";

export default function NewsSection() {
  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">Noticias del día</h3>
        <button className="link-btn">Ver todo</button>
      </div>
      <div className="news-list">
        {dailyNews.map((n) => (
          <article key={n.id} className="news-card">
            <span className="news-card-icon">
              <Newspaper size={16} strokeWidth={2} />
            </span>
            <div>
              <p className="news-card-date">{n.date}</p>
              <h4 className="news-card-title">{n.title}</h4>
              <p className="news-card-excerpt">{n.excerpt}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
