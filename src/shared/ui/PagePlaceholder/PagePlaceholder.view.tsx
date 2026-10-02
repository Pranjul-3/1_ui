import { Wrench } from "lucide-react";
import { PAGE_PLACEHOLDER_TEXT } from "@/shared/config/constants";
import type { PagePlaceholderProps } from "./PagePlaceholder.types";
import styles from "./PagePlaceholder.module.scss";

/** Stand-in content for pages that are not built yet. */
export function PagePlaceholder({ title, description = PAGE_PLACEHOLDER_TEXT.underConstruction }: PagePlaceholderProps) {
  return (
    <div className={styles.root}>
      <div className={styles.icon}>
        <Wrench size={40} aria-hidden />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
    </div>
  );
}
