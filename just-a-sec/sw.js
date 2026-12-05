// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8a98d14f5369.js');self.addEventListener('install',()=>self.skipWaiting());