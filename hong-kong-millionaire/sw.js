// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9c657a496be0.js');self.addEventListener('install',()=>self.skipWaiting());