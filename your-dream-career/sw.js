// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9ff0d93937ad.js');self.addEventListener('install',()=>self.skipWaiting());