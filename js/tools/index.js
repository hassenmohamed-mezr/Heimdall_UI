// Tool registry: each tool turns one backend result {tool, status, data} into stored patient signals.
import clinical from './clinical.js';
import mammography from './mammography.js';

const tools = { [clinical.id]: clinical, [mammography.id]: mammography };
export default tools;
