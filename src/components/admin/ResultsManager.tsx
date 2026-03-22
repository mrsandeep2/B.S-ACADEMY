import { GraduationCap } from "lucide-react";

const ResultsManager = () => {
  return (
    <div>
      <div className="admin-page-header">
        <h1 className="font-display text-2xl font-bold text-foreground">Student Results</h1>
        <p className="text-sm text-muted-foreground font-body">Manage and publish student results</p>
      </div>
      <div className="admin-empty-state">
        <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4">
          <GraduationCap className="h-12 w-12 text-muted-foreground/30" />
        </div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-1">Results Manager</h2>
        <p className="text-sm text-muted-foreground font-body">Coming soon — add and manage student results here.</p>
      </div>
    </div>
  );
};

export default ResultsManager;
