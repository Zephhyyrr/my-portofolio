import { ref } from 'vue';
import { useWindows } from './useWindows';

// The project another part of the desktop asked to see; the Projects window picks it up
const requestedProject = ref(null);

export function useProjectViewer() {
  const { windows, openWindow, setActiveTab, addTabToWindow } = useWindows();

  const openProject = (project) => {
    openWindow('projects');

    // Bring the project list to the front, even if a web page tab is active or it was closed
    const win = windows.find(w => w.id === 'projects');
    const listTab = win.tabs.find(t => t.type === 'component');
    if (listTab) setActiveTab('projects', listTab.id);
    else addTabToWindow('projects', { id: 'main', title: win.title, type: 'component' });

    requestedProject.value = project;
  };

  return { requestedProject, openProject };
}
