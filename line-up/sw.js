// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-78b9340484ab.js');self.addEventListener('install',()=>self.skipWaiting());