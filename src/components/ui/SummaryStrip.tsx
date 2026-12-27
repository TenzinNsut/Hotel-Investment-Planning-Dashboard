export interface SummaryItem {
  label: string;
  value: string;
  title?: string;
}

interface SummaryStripProps {
  items: SummaryItem[];
}

export function SummaryStrip({ items }: SummaryStripProps) {
  return (
    <div className="summary-strip">
      {items.map((item) => (
        <div key={item.label} title={item.title}>
          <span>
            {item.label}
            {item.title ? ' ⓘ' : ''}
          </span>
          <b>{item.value}</b>
        </div>
      ))}
    </div>
  );
}
