import React from 'react';
import { X, Trash2, Clock, ChevronRight } from 'lucide-react';

export default function HistoryDrawer({ open, items, onClose, onSelect, onClear }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50 backdrop-blur-sm p-3">
      <div className="w-full max-w-md bg-cream rounded-3xl border border-sage-mid shadow-soft overflow-hidden max-h-[82vh] flex flex-col">
        <div className="px-4 py-3.5 bg-white border-b border-sage-mid flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-forest" />
            <h2 className="font-display text-lg font-semibold text-forest">
              Spremljeni prijedlozi
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-sage text-forest flex items-center justify-center"
            aria-label="Zatvori"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5">
          {items.length === 0 ? (
            <p className="text-sm text-muted text-center py-6">
              Još nemate spremljenih analiza na ovom uređaju.
            </p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className="w-full text-left bg-white rounded-2xl border border-sage-mid p-2.5 flex items-center gap-3 hover:bg-sage/40 active:scale-[0.99] transition"
              >
                {item.thumb ? (
                  <img
                    src={item.thumb}
                    alt=""
                    className="w-16 h-14 rounded-xl object-cover shrink-0 border border-sage-mid"
                  />
                ) : (
                  <div className="w-16 h-14 rounded-xl bg-sage shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-forest truncate">
                    {item.plan?.spaceType === 'unutarnji'
                      ? 'Unutarnji prostor'
                      : item.plan?.spaceType === 'balkon'
                        ? 'Balkon / terasa'
                        : 'Dvorište'}
                  </div>
                  <div className="text-[11px] text-muted truncate mt-0.5">
                    {item.plan?.climateDetected}
                  </div>
                  <div className="text-[10px] text-sage-dark mt-1">{item.createdAt}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted shrink-0" />
              </button>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="px-4 py-3 bg-white border-t border-sage-mid flex justify-end">
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta-dark hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Obriši lokalnu povijest</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
