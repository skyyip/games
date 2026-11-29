// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-c8ffc543848a.js');self.addEventListener('install',()=>self.skipWaiting());