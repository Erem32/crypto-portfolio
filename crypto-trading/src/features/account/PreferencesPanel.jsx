import { useSettings } from "../../../context/SettingsContext";
import { Button } from "../../ui/Button";
import { Card, CardHeader } from "../../ui/Card";
import Switch from "../../ui/Switch";

const OPTIONS = [
  {
    key: "hideSmallPositions",
    title: "Hide small positions",
    description: "Hide holdings worth less than $10 on the Portfolio page.",
  },
  {
    key: "showPortfolioSummary",
    title: "Show largest position",
    description: "Show your largest position and its share above the holdings table.",
  },
];

/** Display preferences, stored in this browser by SettingsContext. */
function PreferencesPanel({ className }) {
  const settings = useSettings();

  return (
    <Card className={className}>
      <CardHeader
        title="Preferences"
        description="Saved in this browser only."
        action={
          <Button variant="ghost" size="xs" onClick={settings.resetSettings}>
            Reset
          </Button>
        }
      />
      <ul className="divide-y divide-line-soft">
        {OPTIONS.map(({ key, title, description }) => (
          <li key={key} className="flex items-center justify-between gap-6 px-4 py-3.5 sm:px-5">
            <div>
              <p id={`${key}-label`} className="text-[13px] font-medium text-fg">
                {title}
              </p>
              <p id={`${key}-description`} className="mt-0.5 text-xs text-fg-muted">
                {description}
              </p>
            </div>
            <Switch
              checked={settings[key]}
              onChange={(value) => settings.updateSetting(key, value)}
              labelledBy={`${key}-label`}
              describedBy={`${key}-description`}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default PreferencesPanel;
