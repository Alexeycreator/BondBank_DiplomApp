import { Modal, Tab, Tabs } from "react-bootstrap";
import {
  BondDetailRow,
  BondDetailsCard,
} from "../../../../entities/bond/ui/BondDetailsCard";
import { BondHistoryModel } from "../../../../entities/bond/model/bond-history";
import { BondView } from "../../../../entities/bond/model/bonds";
import BondHistoryChart from "./BondHistoryChart";

interface BondDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bond: BondView | null;
  details: BondDetailRow[];
  history: BondHistoryModel[];
  historyLoading: boolean;
  historyError: string | null;
  selectedMonth: string;
  availableMonths: string[];
  currentMonthIndex: number;
  selectedCurrency: string;
  currencyRatesByCode: Record<string, number>;
  chartTextColor: string;
  chartMutedColor: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const BondDetailsModal = ({
  isOpen,
  onClose,
  bond,
  details,
  history,
  historyLoading,
  historyError,
  selectedMonth,
  availableMonths,
  currentMonthIndex,
  selectedCurrency,
  currencyRatesByCode,
  chartTextColor,
  chartMutedColor,
  onPrevMonth,
  onNextMonth,
}: BondDetailsModalProps) => (
  <Modal
    show={isOpen}
    onHide={onClose}
    centered
    size="lg"
    scrollable
    contentClassName="bg-dark text-white border-secondary"
  >
    <Modal.Header closeButton closeVariant="white" className="border-secondary">
      <Modal.Title>Облигация: {bond?.name}</Modal.Title>
    </Modal.Header>
    <Modal.Body>
      {bond && (
        <Tabs
          defaultActiveKey="chart"
          id="bond-details-tabs"
          className="mb-3 custom-tabs"
          fill
          unmountOnExit={false}
        >
          <Tab eventKey="chart" title="📈 График">
            <BondHistoryChart
              bond={bond}
              history={history}
              loading={historyLoading}
              error={historyError}
              selectedMonth={selectedMonth}
              availableMonths={availableMonths}
              currentMonthIndex={currentMonthIndex}
              selectedCurrency={selectedCurrency}
              currencyRatesByCode={currencyRatesByCode}
              chartTextColor={chartTextColor}
              chartMutedColor={chartMutedColor}
              onPrevMonth={onPrevMonth}
              onNextMonth={onNextMonth}
            />
          </Tab>
          <Tab eventKey="info" title="📋 Информация">
            <div style={{ marginTop: "16px" }}>
              <BondDetailsCard title="" rows={details} />
            </div>
          </Tab>
        </Tabs>
      )}
    </Modal.Body>
  </Modal>
);

export default BondDetailsModal;
