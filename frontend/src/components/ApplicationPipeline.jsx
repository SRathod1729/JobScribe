import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { pipeline } from "../data/dashboardData.js";
import { useAppData } from "../context/AppDataContext.jsx";

export default function ApplicationPipeline() {
  const navigate = useNavigate();
  const {
    applications,
    applicationsLoading,
    applicationsError,
    retryLoadApplications,
  } = useAppData();

  const hasLoadedApplications = useRef(false);

  useEffect(() => {
    if (!applicationsLoading && !applicationsError) {
      hasLoadedApplications.current = true;
    }
  }, [applicationsLoading, applicationsError]);

  const isInitialLoading =
    applicationsLoading && !hasLoadedApplications.current;

  const initialLoadError = applicationsError && !hasLoadedApplications.current;

  const pipelineData = pipeline.map((item) => ({
    ...item,
    count: applications.filter(
      (application) => application.status === item.name,
    ).length,
  }));

  const total = pipelineData.reduce((sum, item) => sum + item.count, 0);

  return (
    <section
      id="pipeline"
      className="rounded-xl border border-line bg-panel p-5 sm:p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-semibold">Application pipeline</h2>
          <p className="mt-1 text-sm text-slate-500">
            A snapshot of your job search
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/applications")}
          className="flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200"
        >
          View board <ArrowUpRight size={14} />
        </button>
      </div>

      {initialLoadError ? (
        <div role="alert" className="mt-6">
          <p className="text-sm text-rose-300">
            Application pipeline could not load.
          </p>
          <p className="mt-1 text-sm text-slate-400">{applicationsError}</p>
          <button
            type="button"
            onClick={retryLoadApplications}
            disabled={applicationsLoading}
            className="mt-3 rounded-lg bg-accent px-3 py-2 text-sm text-white disabled:opacity-50"
          >
            {applicationsLoading ? "Retrying..." : "Retry"}
          </button>
        </div>
      ) : (
        <>
          {isInitialLoading && (
            <p role="status" className="mt-6 text-sm text-slate-400">
              Loading application pipeline...
            </p>
          )}

          {applicationsError && hasLoadedApplications.current && (
            <p role="alert" className="mt-4 text-xs text-rose-300">
              Could not refresh application data. Showing last loaded counts.
            </p>
          )}

          {!isInitialLoading && (
            <>
              <div className="mt-7 flex h-3 overflow-hidden rounded-full bg-slate-800">
                {total > 0 &&
                  pipelineData.map((item) => (
                    <div
                      key={item.name}
                      title={`${item.name}: ${item.count}`}
                      className={`${item.color} transition-all`}
                      style={{
                        width: `${(item.count / total) * 100}%`,
                      }}
                    />
                  ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 xl:grid-cols-5">
                {pipelineData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${item.color}`}
                    />
                    <span className="text-xs text-slate-400">{item.name}</span>
                    <span className="ml-auto text-sm font-medium text-slate-200">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>

              {total === 0 && (
                <p className="mt-5 text-sm text-slate-400">
                  No applications yet. Add your first application to get
                  started.
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
