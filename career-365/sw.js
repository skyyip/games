// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4a242589fdf4.js');self.addEventListener('install',()=>self.skipWaiting());