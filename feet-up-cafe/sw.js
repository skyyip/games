// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2bb7fb74f5d9.js');self.addEventListener('install',()=>self.skipWaiting());