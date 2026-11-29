import type { ThemeBoardProps } from '../lib/types';
import { ChalkboardTheme } from '../themes/ChalkboardTheme';
import { CorkboardTheme } from '../themes/CorkboardTheme';
import { MinimalTheme } from '../themes/MinimalTheme';
import { SakuraTheme } from '../themes/SakuraTheme';
import { SkyCloudsTheme } from '../themes/SkyCloudsTheme';
import { StarlightTheme } from '../themes/StarlightTheme';
import { WhiteboardTheme } from '../themes/WhiteboardTheme';

export function BoardCanvas(props: ThemeBoardProps) {
  switch (props.settings.theme) {
    case 'chalkboard':
      return <ChalkboardTheme {...props} />;
    case 'whiteboard':
      return <WhiteboardTheme {...props} />;
    case 'sky':
      return <SkyCloudsTheme {...props} />;
    case 'starlight':
      return <StarlightTheme {...props} />;
    case 'sakura':
      return <SakuraTheme {...props} />;
    case 'corkboard':
      return <CorkboardTheme {...props} />;
    case 'minimal':
      return <MinimalTheme {...props} />;
    default:
      return <ChalkboardTheme {...props} />;
  }
}
