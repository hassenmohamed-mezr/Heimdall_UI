const tools = {};
import clinical from './clinical.js'; tools[clinical.id] = clinical;
import mammography from './mammography.js'; tools[mammography.id] = mammography;

export default tools;

export function initializeTools(context) {
  Object.values(tools).forEach(tool => tool.initialize?.(context));
}
