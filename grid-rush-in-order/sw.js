// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-986d40eeab3a.js');self.addEventListener('install',()=>self.skipWaiting());