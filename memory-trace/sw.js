// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4341daea2aa0.js');self.addEventListener('install',()=>self.skipWaiting());