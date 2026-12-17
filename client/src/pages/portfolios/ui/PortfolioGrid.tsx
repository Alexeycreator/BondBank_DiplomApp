import { Portfolio } from "../../../entities/portfolio/model/types";
import { PORTFOLIO_OPTIONS } from "../../../entities/portfolio/model/portfolio-options";
import { StatusBadge } from "../../../shared/ui/status-badge/StatusBadge";
import styles from "./PortfoliosPage.module.css";

export interface PortfolioPreviewStats {
  value: number;
  yield: number;
  count: number;
}

interface PortfolioGridProps {
  portfolios: Portfolio[];
  previews: Record<number, PortfolioPreviewStats>;
  selectedPortfolioId: number | null;
  formatPrice: (priceInRub: number) => string;
  onSelect: (portfolioId: number) => void;
  onDeleteClick: (event: React.MouseEvent, portfolioId: number) => void;
}

export function PortfolioGrid({
  portfolios,
  previews,
  selectedPortfolioId,
  formatPrice,
  onSelect,
  onDeleteClick,
}: PortfolioGridProps) {
  return (
    <section className={styles.portfoliosSection}>
      <div className={styles.portfolioGrid}>
        {portfolios.map((portfolio) => {
          const preview = previews[portfolio.id] || {
            value: 0,
            yield: 0,
            count: 0,
          };
          const isSelected = selectedPortfolioId === portfolio.id;
          const typeLabel =
            PORTFOLIO_OPTIONS[portfolio.type]?.title ||
            portfolio.type ||
            "Не указан";

          return (
            <article
              key={portfolio.id}
              className={`${styles.portfolioItem} ${
                isSelected ? styles.portfolioItemSelected : ""
              }`}
              onClick={() => onSelect(portfolio.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(portfolio.id);
                }
              }}
            >
              <div className={styles.portfolioCardHeader}>
                <h3>{portfolio.name}</h3>
                <div className={styles.portfolioCardActions}>
                  <span className={styles.portfolioType}>{typeLabel}</span>
                  <button
                    className={styles.deleteIconButton}
                    onClick={(e) => onDeleteClick(e, portfolio.id)}
                    title="Удалить портфель"
                    aria-label="Удалить портфель"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div className={styles.portfolioCardStats}>
                <div>
                  <span>Стоимость</span>
                  <strong>{formatPrice(preview.value)}</strong>
                </div>
                <div>
                  <span>Доходность</span>
                  <div className={styles.portfolioYieldBadge}>
                    <StatusBadge variantType="yield" value={preview.yield} />
                  </div>
                </div>
                <div>
                  <span>Облигаций</span>
                  <strong>{preview.count}</strong>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}