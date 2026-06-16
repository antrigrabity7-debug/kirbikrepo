interface AdComponentProps {
  type: 'in-feed' | 'multiplex' | 'display';
}

export function AdComponent({ type }: AdComponentProps) {
  return (
    <div className="my-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-center dark:border-slate-700/50 dark:bg-slate-900/30">
      <div className="mb-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
        Advertisement - {type === 'in-feed' ? 'In-Feed Ad' : type === 'multiplex' ? 'Multiplex Ad' : 'Display Ad'}
      </div>
      
      {type === 'in-feed' ? (
        <div className="flex flex-col items-center justify-center py-6 px-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg min-h-[90px]">
          <span className="text-sm font-medium text-slate-500">Sponsored Content Stream</span>
          <span className="text-xs text-slate-400 mt-1">This slot will serve a contextual in-feed ad banner.</span>
        </div>
      ) : type === 'multiplex' ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 py-4 px-2 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center rounded-lg bg-white p-3 shadow-xs dark:bg-slate-800">
              <div className="aspect-[4/3] w-full rounded-md bg-slate-100 dark:bg-slate-700" />
              <div className="mt-2 h-3 w-3/4 rounded-sm bg-slate-250 dark:bg-slate-650" />
              <div className="mt-1 h-2 w-1/2 rounded-sm bg-slate-150 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-5 px-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg min-h-[100px] bg-white dark:bg-slate-800 shadow-sm">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-350">Contextual Banner Ad (728x90 style)</span>
          <span className="text-xs text-slate-400 mt-1">Responsive display ad container, optimized for high click-through rates.</span>
        </div>
      )}
    </div>
  );
}
