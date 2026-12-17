import { useMemo } from "react";
import { AdminUserResponseDto } from "../../../entities/user/model/types";
import { DataTable, TableColumn } from "../../../shared/ui/data-table/DataTable";
import { FiltersCard, FilterToolbar } from "../../../shared/ui/filter-popover";
import { FloatingField } from "../../../shared/ui/floating-field";
import { formatDateTime } from "../../../shared/lib/format/formatDateTime";
import styles from "../AdminPage.module.css";

interface AdminUsersPanelProps {
    users: AdminUserResponseDto[];
    isLoading: boolean;
    error: string | null;
    search: string;
    onSearchChange: (value: string) => void;
}

export function AdminUsersPanel({
    users,
    isLoading,
    error,
    search,
    onSearchChange,
}: AdminUsersPanelProps) {
    const filteredUsers = useMemo(() => {
        const query = search.trim().toLocaleLowerCase();
        if (!query) return users;
        return users.filter((user) =>
            [
                user.login,
                user.emailAddress,
                user.phoneNumber ?? "",
                user.secondName,
                user.firstName,
                user.surName,
            ].some((value) => value.toLocaleLowerCase().includes(query)),
        );
    }, [users, search]);

    const columns: TableColumn<AdminUserResponseDto>[] = [
        { key: "id", title: "ID" },
        {
            key: "fullName",
            title: "ФИО",
            render: (user) => `${user.secondName} ${user.firstName} ${user.surName}`.trim(),
        },
        { key: "login", title: "Логин" },
        { key: "emailAddress", title: "Email" },
        { key: "phoneNumber", title: "Телефон", render: (user) => user.phoneNumber || "—" },
        { key: "lastLoginAt", title: "Последний вход", render: (user) => formatDateTime(user.lastLoginAt) },
    ];

    return (
        <section className={styles.section}>
            <FiltersCard>
                <FilterToolbar>
                    <FloatingField
                        id="admin-users-search"
                        className={styles.searchFloating}
                        label="Поиск по ФИО, логину, email"
                        type="search"
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                    />
                </FilterToolbar>
            </FiltersCard>
            {error && <div role="alert" className={styles.noData}>{error}</div>}
            <DataTable
                data={filteredUsers}
                columns={columns}
                keyExtractor={(user) => user.id}
                emptyMessage="Пользователи не найдены"
                isLoading={isLoading}
            />
            <div className={styles.stats}>
                <div className={styles.statItem}>
                    <span className={styles.statValue}>{users.length}</span>
                    <span className={styles.statLabel}>Пользователей в ответе API</span>
                </div>
            </div>
        </section>
    );
}
