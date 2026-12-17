import styles from "../MainPage.module.css";

export interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

export const FeatureCard = ({ icon, title, description }: FeatureCardProps) => (
  <article className={styles.featureCard}>
    <div className={styles.featureIcon} aria-hidden>
      {icon}
    </div>
    <h3 className={styles.featureTitle}>{title}</h3>
    <p className={styles.featureDesc}>{description}</p>
  </article>
);