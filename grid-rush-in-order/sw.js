// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-070b6fe853b0.js');self.addEventListener('install',()=>self.skipWaiting());