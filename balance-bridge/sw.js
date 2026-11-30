// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b8e26831789d.js');self.addEventListener('install',()=>self.skipWaiting());