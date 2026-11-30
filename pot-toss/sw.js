// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6064a109c934.js');self.addEventListener('install',()=>self.skipWaiting());