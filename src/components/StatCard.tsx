import styles from './StatCard.module.scss';

interface Props {
  label: string;
  value: string | number;
  accent?: 'green' | 'blue' | 'amber';
}

export function StatCard({ label, value, accent = 'green' }: Props) {
  return (
    <div className={styles.card}>
      <div className={styles.label}>{label}</div>
      <div className={`${styles.value} ${styles[accent]}`}>{value}</div>
    </div>
  );
}
