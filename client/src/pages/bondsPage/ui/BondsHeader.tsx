import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { BondView } from "../../../entities/bond/model/bonds";
import ExportBonds from "../../../features/bond/import-export/ui/ExportBonds";
import ImportBonds from "../../../features/bond/import-export/ui/ImportBonds";
import styles from "../BondsPage.module.css";

interface BondsHeaderProps {
  isAdmin: boolean;
  isAuthenticated: boolean;
  bonds: BondView[];
  onImport: () => void;
}

const BondsHeader = ({
  isAdmin,
  isAuthenticated,
  bonds,
  onImport,
}: BondsHeaderProps) => (
  <div className={styles.pageHeader}>
    <div>
      <h1 className={styles.pageTitle}>📈 Облигации</h1>
    </div>
    <div className={styles.headerActions}>
      {isAdmin && (
        <OverlayTrigger
          placement="bottom"
          delay={{ show: 1500, hide: 0 }}
          overlay={<Tooltip>Импорт облигаций из CSV</Tooltip>}
        >
          <div>
            <ImportBonds onImport={onImport} />
          </div>
        </OverlayTrigger>
      )}
      {isAuthenticated && (
        <OverlayTrigger
          placement="bottom"
          delay={{ show: 1500, hide: 0 }}
          overlay={<Tooltip>Экспорт облигаций в CSV</Tooltip>}
        >
          <div>
            <ExportBonds bonds={bonds} filename="bonds" />
          </div>
        </OverlayTrigger>
      )}
    </div>
  </div>
);

export default BondsHeader;
