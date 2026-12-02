// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-133c3d8ce17e.js');self.addEventListener('install',()=>self.skipWaiting());