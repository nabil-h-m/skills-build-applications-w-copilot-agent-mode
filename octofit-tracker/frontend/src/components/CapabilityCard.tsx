import { useEffect, useState, type ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  emptyText: string;
  loadItems: () => Promise<ReactNode[]>;
};

export function CapabilityCard({ title, description, emptyText, loadItems }: Props) {
  const [items, setItems] = useState<ReactNode[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    loadItems()
      .then((loadedItems) => {
        if (active) setItems(loadedItems);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unknown error');
      });
    return () => {
      active = false;
    };
  }, [loadItems]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {error ? (
          <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>
        ) : items === undefined ? (
          <p role="status">Loading {title.toLowerCase()}...</p>
        ) : items.length === 0 ? (
          <p>{emptyText}</p>
        ) : (
          <ul>{items}</ul>
        )}
      </div>
    </section>
  );
}
