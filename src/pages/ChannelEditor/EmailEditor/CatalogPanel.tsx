import { useMemo, useState } from 'react';
import { Icon } from '@ui5/webcomponents-react';
import { CATALOG_CATEGORIES, type CatalogItem } from './catalog';
import BlockCatalogCard from './BlockCatalogCard';
import './CatalogPanel.css';

interface Props {
  onAdd: (item: CatalogItem) => void;
}

export default function CatalogPanel({ onAdd }: Props) {
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    headers: true,
    'text-image': true,
    promotions: true,
    products: true,
    default: false,
    saved: false,
    'custom-html': false,
    footer: false,
  });

  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!q) return CATALOG_CATEGORIES;
    return CATALOG_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          (item.description?.toLowerCase().includes(q) ?? false),
      ),
    }));
  }, [q]);

  const totalMatched = filtered.reduce((acc, c) => acc + c.items.length, 0);
  const noResults = q && totalMatched === 0;

  const toggle = (id: string) =>
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="catalogPanel">
      <div className="catalogSearch">
        <Icon name="search" className="catalogSearchIcon" />
        <input
          type="text"
          className="catalogSearchInput"
          placeholder="Search blocks by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {noResults ? (
        <div className="catalogEmpty">
          <Icon name="search" />
          <span>No blocks match "{query}".</span>
        </div>
      ) : (
        <div className="catalogAccordion">
          {filtered.map((cat) => {
            const isOpen = q ? cat.items.length > 0 : !!openIds[cat.id];
            const hasItems = cat.items.length > 0;
            return (
              <div
                key={cat.id}
                className={`catalogAccordionItem ${isOpen ? 'catalogAccordionOpen' : ''}`}
              >
                <button
                  className="catalogAccordionHeader"
                  onClick={() => toggle(cat.id)}
                  type="button"
                >
                  <Icon name="slim-arrow-right" className="catalogAccordionChevron" />
                  <span className="catalogAccordionTitle">{cat.title}</span>
                  {hasItems && (
                    <span className="catalogAccordionCount">{cat.items.length}</span>
                  )}
                </button>
                {isOpen && (
                  <div className="catalogAccordionBody">
                    {hasItems ? (
                      <div className="catalogGrid">
                        {cat.items.map((item) => (
                          <BlockCatalogCard
                            key={`${cat.id}-${item.type}-${item.label}`}
                            item={item}
                            onAdd={onAdd}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="catalogAccordionEmpty">
                        {cat.emptyState ?? 'Nothing here yet.'}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
