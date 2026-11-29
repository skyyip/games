// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-416958e07874.js');self.addEventListener('install',()=>self.skipWaiting());