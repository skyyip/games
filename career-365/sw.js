// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4d6a2cb2ae35.js');self.addEventListener('install',()=>self.skipWaiting());