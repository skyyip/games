// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3bf400cf065b.js');self.addEventListener('install',()=>self.skipWaiting());