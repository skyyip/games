// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1057f269041e.js');self.addEventListener('install',()=>self.skipWaiting());