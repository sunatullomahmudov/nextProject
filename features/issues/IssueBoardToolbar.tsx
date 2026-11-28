"use client";

import { Button } from "@/components/ui/button";
import { issuePriorities, type IssueFilters } from "./types";

interface FilterOption {
    id: string;
    name: string;
}

export type IssueScope = "all" | "mine";
export type IssueView = "board" | "list";

interface IssueBoardToolbarProps {
    scope: IssueScope;
    onScopeChange: (scope: IssueScope) => void;
    view: IssueView;
    onViewChange: (view: IssueView) => void;
    search: string;
    onSearchChange: (search: string) => void;
    filters: IssueFilters;
    onFiltersChange: (filters: IssueFilters) => void;
    states: FilterOption[];
    assignees: FilterOption[];
    labels: FilterOption[];
    cycles: FilterOption[];
    modules: FilterOption[];
}

const selectClass = "block w-full rounded-md border bg-background px-2 py-1.5 text-sm";

function FilterSelect({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: string;
    options: readonly FilterOption[];
    onChange: (value: string) => void;
}) {
    return (
        <label className="space-y-1 text-xs font-medium">
            <span>{label}</span>
            <select className={selectClass} value={value} onChange={(event) => onChange(event.target.value)}>
                <option value="">Any</option>
                {options.map((option) => (
                    <option key={option.id} value={option.id}>{option.name}</option>
                ))}
            </select>
        </label>
    );
}

export default function IssueBoardToolbar({
    scope,
    onScopeChange,
    view,
    onViewChange,
    search,
    onSearchChange,
    filters,
    onFiltersChange,
    states,
    assignees,
    labels,
    cycles,
    modules,
}: IssueBoardToolbarProps) {
    const priorities = issuePriorities.map((priority) => ({
        id: priority,
        name: priority[0].toUpperCase() + priority.slice(1),
    }));
    const filterOptions = [
        { key: "state", label: "Status", options: states },
        { key: "priority", label: "Priority", options: priorities },
        { key: "assignee", label: "Assignee", options: assignees },
        { key: "label", label: "Label", options: labels },
        { key: "cycle", label: "Cycle", options: cycles },
        { key: "module", label: "Module", options: modules },
    ] as const;

    return (
        <div className="space-y-3 rounded-lg border bg-card p-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div role="group" aria-label="Work item scope" className="flex gap-1">
                    <Button type="button" variant={scope === "all" ? "default" : "ghost"} aria-pressed={scope === "all"} onClick={() => onScopeChange("all")}>
                        All Issues
                    </Button>
                    <Button type="button" variant={scope === "mine" ? "default" : "ghost"} aria-pressed={scope === "mine"} onClick={() => onScopeChange("mine")}>
                        My Issues
                    </Button>
                </div>
                <label className="grow space-y-1 text-xs font-medium sm:grow-0">
                    <span>Search</span>
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Search work items"
                        className={selectClass}
                    />
                </label>
                <div role="group" aria-label="Work item view" className="flex gap-1">
                    <Button type="button" variant={view === "board" ? "secondary" : "ghost"} aria-pressed={view === "board"} onClick={() => onViewChange("board")}>
                        Board
                    </Button>
                    <Button type="button" variant={view === "list" ? "secondary" : "ghost"} aria-pressed={view === "list"} onClick={() => onViewChange("list")}>
                        List
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-3 xl:grid-cols-5">
                {filterOptions.map(({ key, label, options }) => (
                    (scope === "all" || key !== "assignee") && (
                        <FilterSelect
                            key={key}
                            label={label}
                            options={options}
                            value={filters[key] ?? ""}
                            onChange={(value) => onFiltersChange({ ...filters, [key]: value || undefined })}
                        />
                    )
                ))}
                <label className="space-y-1 text-xs font-medium">
                    <span>Sort by</span>
                    <select
                        className={selectClass}
                        value={filters.sort_by ?? ""}
                        onChange={(event) => {
                            const sort = (event.target.value || undefined) as IssueFilters["sort_by"];
                            onFiltersChange({ ...filters, sort_by: sort, order: sort ? filters.order ?? "asc" : undefined });
                        }}
                    >
                        <option value="">Default</option>
                        <option value="sort_order">Manual order</option>
                        <option value="created_at">Created</option>
                        <option value="updated_at">Updated</option>
                        <option value="priority">Priority</option>
                        <option value="due_date">Due date</option>
                    </select>
                </label>
                <label className="space-y-1 text-xs font-medium">
                    <span>Direction</span>
                    <select
                        className={selectClass}
                        disabled={!filters.sort_by}
                        value={filters.order ?? "asc"}
                        onChange={(event) => onFiltersChange({ ...filters, order: event.target.value === "desc" ? "desc" : "asc" })}
                    >
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </select>
                </label>
                <Button
                    type="button"
                    variant="outline"
                    disabled={!search && !Object.values(filters).some(Boolean)}
                    onClick={() => {
                        onSearchChange("");
                        onFiltersChange({});
                    }}
                >
                    Clear filters
                </Button>
            </div>
        </div>
    );
}
