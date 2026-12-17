import { DataTable, TableColumn } from "../../../shared/ui/data-table/DataTable";
import PaginationControl from "../../../shared/ui/pagination/PaginationControl";
import { SearchFilters } from "../../../shared/ui/search-filters/SearchFilters";
import { BondView } from "../../../entities/bond/model/bonds";
import styles from "../BondsPage.module.css";

interface BondsTableSectionProps {
  bonds: BondView[];
  pageBonds: BondView[];
  columns: TableColumn<BondView>[];
  loading: boolean;
  isSearching: boolean;
  searchType: string;
  searchIsin: string;
  onSearch: (type: string, isin: string) => void;
  onResetSearch: () => void;
  availableTypes: { value: string; label: string }[];
  searchError: string | null;
  selectedBond: BondView | null;
  onBondClick: (bond: BondView) => void;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  sortValue?: string;
  sortOptions?: { value: string; label: string }[];
  onSortChange?: (value: string) => void;
}

const BondsTableSection = ({
  bonds,
  pageBonds,
  columns,
  loading,
  isSearching,
  searchType,
  searchIsin,
  onSearch,
  onResetSearch,
  availableTypes,
  searchError,
  selectedBond,
  onBondClick,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  sortValue,
  sortOptions,
  onSortChange,
}: BondsTableSectionProps) => (
  <section className={styles.tableSection}>
    <div className={styles.tableHeader}>
      <h2 className={styles.sectionTitle}>
        Список облигаций{" "}
        {!loading && !isSearching && `(${bonds.length})`}
        {isSearching && " (поиск...)"}
      </h2>
    </div>

    <SearchFilters
      searchType={searchType}
      searchIsin={searchIsin}
      onSearch={onSearch}
      onReset={onResetSearch}
      availableTypes={availableTypes}
      serverError={searchError}
      sortValue={sortValue}
      sortOptions={sortOptions}
      onSortChange={onSortChange}
    />

    <DataTable
      data={pageBonds}
      columns={columns}
      keyExtractor={(bond) => `${bond.type}-${bond.id}`}
      onRowClick={onBondClick}
      rowClassName={(bond) =>
        selectedBond?.id === bond.id && selectedBond?.type === bond.type
          ? styles.selectedRow
          : ""
      }
      emptyMessage={loading || isSearching ? "" : "Облигации не найдены"}
      startIndex={(currentPage - 1) * pageSize + 1}
      isLoading={loading || isSearching}
    />

    {!loading && !isSearching && totalPages > 0 && (
      <PaginationControl
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    )}
  </section>
);

export default BondsTableSection;
