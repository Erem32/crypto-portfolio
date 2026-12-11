import { useState } from "react";
import { LineChart } from "lucide-react";
import { useNetWorthSeries } from "../../../api/useNetWorthSeries";
import { formatUSD } from "../../lib/format";
import { Card, CardBody, CardHeader } from "../../ui/Card";
import SegmentedControl from "../../ui/SegmentedControl";
import Skeleton from "../../ui/Skeleton";
import PerformanceChart from "./PerformanceChart";

const PERIODS = { "7D": 7, "30D": 30, "90D": 90 };

function toPoints(series) {
  return (Array.isArray(series) ? series : [])
    .map((p) => ({ t: new Date(p.date).getTime(), y: Number(p.net_worth_usd) }))
    .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.y))
    .sort((a, b) => a.t - b.t);
}

function PerformancePanel({ className }) {
  const [period, setPeriod] = useState("30D");
  const { points: series, loading, error } = useNetWorthSeries(PERIODS[period]);
  const points = toPoints(series);

  let body;
  if (loading) {
    body = <Skeleton className="h-64" />;
  } else if (error) {
    body = (
      <p className="grid h-64 place-items-center text-sm text-loss">
        Couldn’t load performance history.
      </p>
    );
  } else if (points.length < 2) {
    body = (
      <div className="grid h-64 place-items-center text-center">
        <div>
          <LineChart aria-hidden="true" className="mx-auto size-8 text-fg-subtle" />
          <p className="mt-3 text-sm text-fg">
            {points.length === 1
              ? `Today: ${formatUSD(points[0].y)}`
              : "No history yet"}
          </p>
          <p className="mt-1 max-w-xs text-xs text-fg-muted">
            Your net worth is recorded once a day. The chart fills in as you
            come back.
          </p>
        </div>
      </div>
    );
  } else {
    body = <PerformanceChart points={points} />;
  }

  return (
    <Card className={className}>
      <CardHeader
        title="Performance"
        description="Net worth, recorded daily"
        action={
          <SegmentedControl
            label="Period"
            options={Object.keys(PERIODS)}
            value={period}
            onChange={setPeriod}
          />
        }
      />
      <CardBody>{body}</CardBody>
    </Card>
  );
}

export default PerformancePanel;
