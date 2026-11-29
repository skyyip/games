// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-361eddb282a6.js');self.addEventListener('install',()=>self.skipWaiting());