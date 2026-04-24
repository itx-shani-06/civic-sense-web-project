import { STATUS_STEPS } from '../../utils/constants.js';

export default function ProgressBar({ status }) {
  const currentIdx = Math.max(0, STATUS_STEPS.indexOf(status));

  return (
    <div className="w-full">
      <ol className="flex items-center w-full">
        {STATUS_STEPS.map((step, i) => {
          const completed = i <= currentIdx;
          const isLast = i === STATUS_STEPS.length - 1;
          return (
            <li
              key={step}
              className={`flex items-center ${isLast ? '' : 'w-full'} ${completed ? 'text-brand-600' : 'text-slate-400'}`}
            >
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 text-xs font-semibold ${
                  completed ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {i + 1}
              </span>
              {!isLast && (
                <span
                  className={`flex-1 h-0.5 mx-2 ${completed && i < currentIdx ? 'bg-brand-600' : 'bg-slate-200'}`}
                />
              )}
            </li>
          );
        })}
      </ol>
      <ol className="mt-2 flex items-center w-full text-xs">
        {STATUS_STEPS.map((step, i) => (
          <li key={step} className={`${i === STATUS_STEPS.length - 1 ? '' : 'w-full'} ${i <= currentIdx ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
