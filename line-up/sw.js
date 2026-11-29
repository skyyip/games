// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b56b8693d2d0.js');self.addEventListener('install',()=>self.skipWaiting());