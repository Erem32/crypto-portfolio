import { useSettings } from "../../context/SettingsContext";
import { Button } from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import Switch from "../ui/Switch";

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

function Settings() {
  const settings = useSettings();

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader
          title="Preferences"
          description="Saved in this browser only."
        />
        <ul className="mt-2 divide-y divide-line">
          {OPTIONS.map(({ key, title, description }) => (
            <li key={key} className="flex items-center justify-between gap-6 px-4 py-4 sm:px-5">
              <div>
                <p id={`${key}-label`} className="text-sm font-medium text-fg">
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
        <div className="flex justify-end border-t border-line p-4 sm:px-5">
          <Button variant="ghost" size="sm" onClick={settings.resetSettings}>
            Reset to defaults
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default Settings;
