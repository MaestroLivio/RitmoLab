import { useEffect, useState } from 'react';
import { settingsManager } from '../engine/SettingsManager';

export function useScoreSettings() {
  const [settings, setSettings] = useState(() => settingsManager.getAll());
  useEffect(() => settingsManager.subscribe(setSettings), []);
  const blocks = settings.scoreNotation === 'blocks';
  const setBlocks = enabled => settingsManager.set('scoreNotation', enabled ? 'blocks' : 'conventional');
  return { blocks, setBlocks, palette: settings.noteColors, colorNoteheads: settings.colorNoteheads };
}
