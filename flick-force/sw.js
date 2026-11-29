// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1d0f1a0ebee1.js');self.addEventListener('install',()=>self.skipWaiting());