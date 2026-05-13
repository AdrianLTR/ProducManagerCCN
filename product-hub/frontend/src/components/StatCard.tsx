export function StatCard({ label, value, note, onClick }: { label: string; value: string | number; note?: string; onClick?: () => void }) {
  return (
    <button className="statCard" onClick={onClick}>
      <span>{label}</span>
      <strong>{value}</strong>
      {note ? <small>{note}</small> : null}
    </button>
  );
}
