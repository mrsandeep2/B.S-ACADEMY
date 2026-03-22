import { IndianRupee } from "lucide-react";

const FeeManager = () => {
  return (
    <div>
      <div className="admin-page-header">
        <h1 className="font-display text-2xl font-bold text-foreground">Fee Management</h1>
        <p className="text-sm text-muted-foreground font-body">Manage tuition, admission, exam & transport fees</p>
      </div>
      <div className="admin-empty-state">
        <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4">
          <IndianRupee className="h-12 w-12 text-muted-foreground/30" />
        </div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-1">Fee Management</h2>
        <p className="text-sm text-muted-foreground font-body">Coming soon — manage fees, dues, and receipts here.</p>
      </div>
    </div>
  );
};

export default FeeManager;
