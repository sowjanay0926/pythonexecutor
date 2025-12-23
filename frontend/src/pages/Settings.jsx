import { useEffect, useState } from "react";
import { ExecutionMode } from "../services/execution/executionService";
import { getSettings, resetSettings, saveSettings } from "../services/settings";

function Settings() {
  const [settings, setSettings] = useState(getSettings());
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const handleSave = () => {
    const sanitized = {
      ...settings,
      runTimeoutMs: clamp(settings.runTimeoutMs, 1000, 30000),
      autoSaveDelayMs: clamp(settings.autoSaveDelayMs, 100, 2000),
    };
    const updated = saveSettings(sanitized);
    setSettings(updated);
    setNotice("Settings saved. Reopen the workspace to apply defaults.");
  };

  const handleReset = () => {
    const updated = resetSettings();
    setSettings(updated);
    setNotice("Settings reset to defaults.");
  };

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Configure defaults for your browser runtime.</p>
        </div>
      </div>
      {notice && <div className="notice">{notice}</div>}
      <div className="settings-panel">
        <div className="form-field">
          <label htmlFor="runMode">Default execution mode</label>
          <select
            id="runMode"
            value={settings.defaultRunMode}
            onChange={(event) => updateSetting("defaultRunMode", event.target.value)}
          >
            <option value={ExecutionMode.AUTO}>Auto (Browser)</option>
            <option value={ExecutionMode.BROWSER}>Browser</option>
            <option value={ExecutionMode.REMOTE}>Remote (future)</option>
          </select>
          <p className="field-hint">Remote mode is disabled in Phase-1.</p>
        </div>

        <div className="form-field">
          <label htmlFor="timeout">Run timeout (ms)</label>
          <input
            id="timeout"
            type="number"
            min="1000"
            max="30000"
            value={settings.runTimeoutMs}
            onChange={(event) =>
              updateSetting("runTimeoutMs", Number(event.target.value || 0))
            }
          />
          <p className="field-hint">Recommended range: 5000 to 12000 ms.</p>
        </div>

        <div className="form-field">
          <label htmlFor="autosave">Autosave delay (ms)</label>
          <input
            id="autosave"
            type="number"
            min="100"
            max="2000"
            value={settings.autoSaveDelayMs}
            onChange={(event) =>
              updateSetting("autoSaveDelayMs", Number(event.target.value || 0))
            }
          />
          <p className="field-hint">Lower values save more often.</p>
        </div>

        <div className="settings-actions">
          <button className="button primary" onClick={handleSave}>
            Save Settings
          </button>
          <button className="button ghost" onClick={handleReset}>
            Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
}

function clamp(value, min, max) {
  const number = Number(value || 0);
  if (Number.isNaN(number)) {
    return min;
  }
  return Math.min(Math.max(number, min), max);
}

export default Settings;
