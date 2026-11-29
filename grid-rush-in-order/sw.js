// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-76d8f12f1620.js');self.addEventListener('install',()=>self.skipWaiting());