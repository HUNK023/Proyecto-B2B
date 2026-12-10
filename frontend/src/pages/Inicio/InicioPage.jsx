import TrendingProducts from "./TrendingProducts";
import NearbyMap from "./NearbyMap";
import NewsSection from "./NewsSection";
import ForumSection from "./ForumSection";
import "./InicioPage.css";

export default function InicioPage() {
  return (
    <div className="inicio-page">
      <TrendingProducts />
      <NearbyMap />
      <div className="inicio-two-col">
        <NewsSection />
        <ForumSection />
      </div>
    </div>
  );
}
