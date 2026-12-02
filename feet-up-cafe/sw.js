// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-a876bc530fff.js');self.addEventListener('install',()=>self.skipWaiting());