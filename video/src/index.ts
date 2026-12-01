// Remotion's entry point: loads the fonts and registers the compositions in Root.
import {registerRoot} from 'remotion';
import {loadFonts} from './fonts';
import {RemotionRoot} from './Root';

// loadFont holds every render until the fonts are ready, so nothing awaits this here.
void loadFonts();
registerRoot(RemotionRoot);
