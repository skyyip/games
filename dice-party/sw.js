// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1f378c7be3e8.js');self.addEventListener('install',()=>self.skipWaiting());