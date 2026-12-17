import React, {
  forwardRef,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import styles from "./FloatingField.module.css";

type BaseProps = {
  id: string;
  label: string;
  requiredMark?: boolean;
  error?: string;
  className?: string;
};

type InputProps = BaseProps & {
  as?: "input";
  value: string;
} & Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "id" | "value" | "placeholder" | "className"
  >;

type TextareaProps = BaseProps & {
  as: "textarea";
  value: string;
} & Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    "id" | "value" | "placeholder" | "className"
  >;

type SelectProps = BaseProps & {
  as: "select";
  value: string;
  children: React.ReactNode;
} & Omit<
    SelectHTMLAttributes<HTMLSelectElement>,
    "id" | "value" | "className" | "children"
  >;

export type FloatingFieldProps = InputProps | TextareaProps | SelectProps;

function isFilled(value: string, as: "input" | "textarea" | "select") {
  if (as === "select") return value !== "";
  return value.trim().length > 0;
}

export const FloatingField = forwardRef<
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  FloatingFieldProps
>(function FloatingField(props, ref) {
  const {
    id,
    label,
    requiredMark,
    error,
    className,
    value,
    as = "input",
  } = props;

  const filled = isFilled(value, as);
  const innerClass = `${styles.inner} ${filled ? styles.innerFilled : ""}`;

  const labelNode = (
    <label
      htmlFor={id}
      className={`${styles.label} ${as === "textarea" ? styles.textareaLabel : ""}`}
    >
      {label}
      {requiredMark ? <span className={styles.required}> *</span> : null}
    </label>
  );

  if (as === "textarea") {
    const { as: _as, label: _l, requiredMark: _r, error: _e, ...rest } =
      props as TextareaProps;
    return (
      <div className={`${styles.field} ${className ?? ""}`}>
        <div className={innerClass}>
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            id={id}
            value={value}
            placeholder=" "
            className={`${styles.textarea} ${error ? styles.inputError : ""}`}
            {...rest}
          />
          {labelNode}
        </div>
        {error ? <div className={styles.errorText}>{error}</div> : null}
      </div>
    );
  }

  if (as === "select") {
    const {
      as: _as,
      label: _l,
      requiredMark: _r,
      error: _e,
      children,
      ...rest
    } = props as SelectProps;
    return (
      <div className={`${styles.field} ${className ?? ""}`}>
        <div className={innerClass}>
          <select
            ref={ref as React.Ref<HTMLSelectElement>}
            id={id}
            value={value}
            className={`${styles.select} ${error ? styles.inputError : ""}`}
            {...rest}
          >
            {children}
          </select>
          {labelNode}
        </div>
        {error ? <div className={styles.errorText}>{error}</div> : null}
      </div>
    );
  }

  const { as: _as, label: _l, requiredMark: _r, error: _e, ...rest } =
    props as InputProps;

  return (
    <div className={`${styles.field} ${className ?? ""}`}>
      <div className={innerClass}>
        <input
          ref={ref as React.Ref<HTMLInputElement>}
          id={id}
          value={value}
          placeholder=" "
          className={`${styles.input} ${error ? styles.inputError : ""}`}
          {...rest}
        />
        {labelNode}
      </div>
      {error ? <div className={styles.errorText}>{error}</div> : null}
    </div>
  );
});