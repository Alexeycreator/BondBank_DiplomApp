import React from "react";
import styles from "./FilterPopover.module.css";

export interface FilterRadioOption {
  value: string;
  label: string;
}

interface FilterRadioPanelProps {
  name: string;
  value: string;
  options: FilterRadioOption[];
  onChange: (value: string) => void;
}

export const FilterRadioPanel: React.FC<FilterRadioPanelProps> = ({
  name,
  value,
  options,
  onChange,
}) => (
  <div className={styles.radioGroup} role="radiogroup">
    {options.map((option) => (
      <label key={option.value} className={styles.radioOption}>
        <input
          type="radio"
          name={name}
          value={option.value}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
        />
        <span>{option.label}</span>
      </label>
    ))}
  </div>
);