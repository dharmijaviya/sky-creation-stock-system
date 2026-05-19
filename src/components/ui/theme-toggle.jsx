import { MoonStar, SunMedium } from 'lucide-react';
import { Button } from './button';
import { useTheme } from '../../context/theme-context';

export function ThemeToggle() {
  const { mode, toggleMode } = useTheme();
  return <Button variant="outline" size="icon" onClick={toggleMode}>{mode === 'dark' ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}</Button>;
}
